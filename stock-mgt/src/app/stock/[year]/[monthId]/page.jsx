"use client";

import React, { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { Plus, ArrowLeft, Bell, CheckCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { getMonths, getMonthlyStockProducts } from "@/lib/api";
import ConfirmModal from "@/components/ConfirmModal";
import StockTable from "@/components/StockTable";
import {
  isMonthEditable,
  isMonthAddable,
  MONTH_READ_ONLY_MESSAGE,
} from "@/lib/stock-utils";

export default function MonthStockPage() {
  const params = useParams();
  const router = useRouter();
  const year = params.year;
  const monthId = params.monthId;

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [monthInfo, setMonthInfo] = useState(null);
  const [allMonths, setAllMonths] = useState([]);
  const [expandedCategories, setExpandedCategories] = useState(new Set());
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [showNotification, setShowNotification] = useState(true);

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  function buildCategoryTree(flat) {
    const map = new Map();
    const roots = [];

    flat.forEach((item) => {
      const idStr = String(item.id);
      map.set(idStr, { ...item, children: [] });
    });

    flat.forEach((item) => {
      const idStr = String(item.id);
      const node = map.get(idStr);
      const parentId = item.parent_id || item.parentId;

      if (parentId && map.has(String(parentId))) {
        map.get(String(parentId)).children.push(node);
      } else {
        roots.push(node);
      }
    });
    return roots;
  }

  const getAllCategoryIds = (cats) => {
    const ids = new Set();
    const traverse = (nodes) => {
      nodes.forEach((node) => {
        ids.add(String(node.id));
        if (node.children && node.children.length > 0) {
          traverse(node.children);
        }
      });
    };
    traverse(cats);
    return ids;
  };

  const loadData = useCallback(async () => {
    if (!monthId || !year) return;

    try {
      setLoading(true);
      setError("");

      const monthsData = await getMonths();
      setAllMonths(monthsData);

      const currentMonthInfo = monthsData.find(
        (m) =>
          String(m.id) === String(monthId) && String(m.year) === String(year),
      );

      if (currentMonthInfo) {
        setMonthInfo({
          month: currentMonthInfo.month,
          name: `${year}_${monthNames[currentMonthInfo.month - 1]}`,
        });

        const response = await getMonthlyStockProducts(monthId);

        const rawProducts = Array.isArray(response)
          ? response
          : response.products || [];
        console.log("🎯 FULL DATABASE PRODUCTS:", rawProducts);
        setProducts(rawProducts);

        const categoryMap = new Map();

        rawProducts.forEach((p) => {
          const pId = p.parent_category_id || p.parentCategoryId || p.parentId;
          const pName =
            p.category_name ||
            p.categoryName ||
            p.parentName ||
            "Main Category";
          const cId = p.category_id || p.categoryId;
          const cName = p.item_description || p.itemDescription || p.itemName;

          if (pId && !categoryMap.has(String(pId))) {
            categoryMap.set(String(pId), {
              id: pId,
              name: pName,
              parent_id: null,
            });
          }

          if (cId && !categoryMap.has(String(cId))) {
            categoryMap.set(String(cId), {
              id: cId,
              name: cName,
              parent_id: pId || null,
            });
          }
        });

        const uniqueCategories = Array.from(categoryMap.values());
        const tree = buildCategoryTree(uniqueCategories);

        setCategories(tree);
        setExpandedCategories(getAllCategoryIds(tree));
      } else {
        setError(
          `No stock record found for Year: ${year} with Month ID: ${monthId}`,
        );
      }
    } catch (err) {
      setError(err.message || "Failed to load real-time stock data");
    } finally {
      setLoading(false);
    }
  }, [year, monthId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  // Notification Timer
  useEffect(() => {
    const hideTimer = setTimeout(() => {
      setShowNotification(false);
    }, 5000);
    return () => clearTimeout(hideTimer);
  }, []);

  const calculateTotalPurchase = (p) =>
    Number(p.purchase_qty_1st ?? p.purchaseQty1st ?? 0) +
    Number(p.purchase_qty_2nd ?? p.purchaseQty2nd ?? 0) +
    Number(p.purchase_qty_3rd ?? p.purchaseQty3rd ?? 0);

  const calculateTotalUsed = (p) =>
    Number(p.used_qty_1st_week ?? p.usedQty1stWeek ?? 0) +
    Number(p.used_qty_2nd_week ?? p.usedQty2ndWeek ?? 0) +
    Number(p.used_qty_3rd_week ?? p.usedQty3rdWeek ?? 0) +
    Number(p.used_qty_4th_week ?? p.usedQty4thWeek ?? 0) +
    Number(p.used_qty_5th_week ?? p.usedQty5thWeek ?? 0);

  const calculateClosingQty = (p) =>
    Number(p.opening_qty ?? p.openingQty ?? 0) +
    calculateTotalPurchase(p) -
    calculateTotalUsed(p);

  const isAtMinimumThreshold = (product) => {
    const threshold =
      product.minimum_threshold ?? product.minimumThreshold ?? 0;
    const currentStock =
      product.closing_qty ?? product.closingQty ?? calculateClosingQty(product);
    return currentStock <= threshold;
  };

  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;

  const canEdit = monthInfo
    ? isMonthEditable(currentYear, currentMonth, Number(year), monthInfo.month)
    : false;

  const canAdd = monthInfo
    ? isMonthAddable(currentYear, currentMonth, Number(year), monthInfo.month)
    : false;

  const isPreviousMonth = () => {
    if (!monthInfo) return false;
    if (Number(year) < currentYear) return true;
    if (Number(year) === currentYear && monthInfo.month < currentMonth)
      return true;
    return false;
  };

  const canDeleteProduct = (product) => {
    if (!canEdit || isPreviousMonth()) return false;
    const opening = product.opening_qty ?? product.openingQty ?? 0;
    return Number(opening) === 0 && calculateTotalPurchase(product) === 0;
  };

  const toggleExpand = (categoryId) => {
    const newExpanded = new Set(expandedCategories);
    const idStr = String(categoryId);
    if (newExpanded.has(idStr)) {
      newExpanded.delete(idStr);
    } else {
      newExpanded.add(idStr);
    }
    setExpandedCategories(newExpanded);
  };

  const handleDelete = (productId) => {
    if (!canEdit) {
      toast.error(MONTH_READ_ONLY_MESSAGE);
      return;
    }
    setConfirmDelete(productId);
  };

  const confirmDeleteProduct = async () => {
    if (!confirmDelete || !canEdit) return;
    try {
      setProducts(
        products.filter((p) => String(p.id) !== String(confirmDelete)),
      );
      toast.success("Product removed from view");
    } catch (err) {
      toast.error("Failed to delete product");
    } finally {
      setConfirmDelete(null);
    }
  };

  const groupProducts = (productsList) => {
    const groups = {};

    if (!Array.isArray(productsList)) return [];

    productsList.forEach((product) => {
      // 💡 API ကနေ Parent Category Name ပါလာခဲ့ရင် ယူမယ်၊ မပါရင် 'Electronics' လို့ ယာယီသတ်မှတ်မယ်
      const parentName =
        product.parentName ||
        product.category_name ||
        product.categoryName ||
        "Electronics";
      const parentId =
        product.parentId || product.parent_category_id || "parent-1";

      if (!groups[parentName]) {
        groups[parentName] = {
          parent: { id: parentId, name: parentName },
          products: [],
        };
      }

      // 💡 Smartphone, Laptop စတဲ့ နာမည်တွေ ပါလာမယ့် Key များကို ရှာဖွေခြင်း
      // သင့် Database Query ပေါ်မူတည်ပြီး 'product_name' သို့မဟုတ် 'item_description' ဖြစ်နိုင်လို့ အကုန် safe စစ်ထားပါတယ်
      const childName =
        product.productName ||
        product.product_name ||
        product.productDescription ||
        product.item_description ||
        product.itemDescription ||
        product.itemName ||
        "Unknown Item";

      groups[parentName].products.push({
        ...product,
        displayChildName: childName,
      });
    });

    return Object.values(groups);
  };

  const groupedProducts = groupProducts(products || []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error && !monthInfo) {
    return (
      <div className="p-8">
        <button
          onClick={() => router.push("/stock")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Stock</span>
        </button>
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={loadData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        {!canEdit && allMonths.length > 0 && (
          <div className="mb-4 p-4 bg-gray-100 border border-gray-300 rounded-lg text-gray-700 text-sm">
            {MONTH_READ_ONLY_MESSAGE} This month is view-only.
          </div>
        )}
        {showNotification && products.some(isAtMinimumThreshold) && (
          <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-3">
            <Bell className="w-5 h-5 text-yellow-600" />
            <span className="text-yellow-800">
              Warning: Some products have current stock at or below minimum
              threshold.
            </span>
          </div>
        )}

        <div className="flex items-center justify-between mb-6">
          <div>
            <button
              onClick={() => router.push(`/stock/${year}`)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-2"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Months</span>
            </button>
            <h1 className="text-3xl font-bold text-gray-800">
              Stock Management - {monthInfo?.name || year}
            </h1>
          </div>
          {canEdit && (
            <div className="flex items-center gap-3">
              <Link href={`/stock/${year}/${monthId}/check`}>
                <span className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors cursor-pointer">
                  <CheckCircle className="w-5 h-5" />
                  <span>Stock Check</span>
                </span>
              </Link>
              {canAdd && (
                <button
                  onClick={() => router.push(`/stock/${year}/${monthId}/add`)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  <span>Add Product</span>
                </button>
              )}
            </div>
          )}
        </div>

        <StockTable
          groupedProducts={groupedProducts}
          expandedCategories={expandedCategories}
          toggleExpand={toggleExpand}
          canDeleteProduct={canDeleteProduct}
          calculateTotalPurchase={calculateTotalPurchase}
          calculateTotalUsed={calculateTotalUsed}
          calculateClosingQty={calculateClosingQty}
          isAtMinimumThreshold={isAtMinimumThreshold}
          canEdit={canEdit}
          handleDelete={handleDelete}
          router={router}
          year={year}
          monthId={monthId}
        />
      </div>

      <ConfirmModal
        isOpen={confirmDelete !== null}
        onClose={() => setConfirmDelete(null)}
        onConfirm={confirmDeleteProduct}
        title="Delete Product"
        description="Are you sure you want to delete this product? This action cannot be undone."
      />
    </div>
  );
}
