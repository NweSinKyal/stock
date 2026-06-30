"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Pencil,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import ConfirmModal from "@/components/ConfirmModal"; // 🎯 သင့်စနစ်ထဲက ConfirmModal လမ်းကြောင်းအတိုင်း လိုအပ်သလို ပြင်ပါ

export default function StockTable({
  groupedProducts,
  expandedCategories,
  toggleExpand,
  canEdit,
  canDeleteProduct,
  handleDelete, // parent ဆီကလာတဲ့ API သမား
  isAtMinimumThreshold,
  calculateTotalPurchase,
  calculateTotalUsed,
  calculateClosingQty,
  router,
  year,
  monthId,
}) {
  // 🎯 ၁။ Modal ပြသရန်နှင့် ဖျက်မည့် ID ကို မှတ်ထားရန် State တည်ဆောက်ခြင်း
  const [modalOpen, setModalOpen] = useState(false);
  const [activeProductId, setActiveProductId] = useState(null);

  // 🎯 ၂။ Trash Button နှိပ်လိုက်လျှင် မူလအတိုင်း တိုက်ရိုက်မဖျက်ဘဲ Modal ကို အရင်ဖွင့်ခြင်း
  const onDeleteClick = (id) => {
    setActiveProductId(id);
    setModalOpen(true);
  };

  // 🎯 ၃။ Modal ထဲက 'Delete' ကို အတည်ပြုလိုက်သည့်အခါမှ Parent ရဲ့ handleDelete ကို လှမ်းခေါ်ခြင်း
  const onConfirmDelete = async () => {
    if (!activeProductId) return;

    // Parent ဆီက တက်လာမယ့် အလုပ် (API fetch) ကို အလုပ်လုပ်ခိုင်းခြင်း
    await handleDelete(activeProductId);

    // ပြန်ပိတ်ပြီး state ရှင်းလင်းခြင်း
    setModalOpen(false);
    setActiveProductId(null);
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-x-auto">
      <table className="w-full text-sm border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-100 border-b border-gray-300 text-gray-700">
            <th
              className="px-3 py-3 text-center font-semibold text-xs border-r border-gray-300"
              rowSpan={2}
            >
              Sr.
            </th>
            <th
              className="px-3 py-3 text-left font-semibold text-xs border-r border-gray-300"
              rowSpan={2}
            >
              Item Description
            </th>
            <th
              className="px-3 py-3 text-center font-semibold text-xs border-r border-gray-300"
              rowSpan={2}
            >
              Price
            </th>
            <th
              className="px-3 py-3 text-center font-semibold text-xs border-r border-gray-300"
              rowSpan={2}
            >
              Opening Qty
            </th>
            <th
              className="px-3 py-2 text-center font-semibold text-xs bg-blue-50 border-r border-gray-300"
              colSpan={3}
            >
              Purchasing Information
            </th>
            <th
              className="px-3 py-2 text-center font-semibold text-xs bg-gray-50 border-r border-gray-300"
              colSpan={6}
            >
              Checking Information
            </th>
            <th
              className="px-3 py-2 text-center font-semibold text-xs bg-yellow-50 border-r border-gray-300"
              colSpan={2}
            >
              Closing Information
            </th>
            <th
              className="px-3 py-3 text-center font-semibold text-xs border-l border-gray-300"
              rowSpan={2}
            >
              Action
            </th>
          </tr>
          <tr className="bg-gray-50 border-b border-gray-300 text-gray-600">
            <th className="px-2 py-2 border-r border-gray-300 text-center text-[11px] bg-blue-50">
              1st time: Purchase Qty
            </th>
            <th className="px-2 border-r border-gray-300 py-2 text-center text-[11px] bg-blue-50">
              2nd time: Purchase Qty
            </th>
            <th className="px-2 border-r border-gray-300 py-2 text-center text-[11px] bg-blue-50">
              3rd time: Purchase Qty
            </th>
            <th className="px-3 py-2 text-center font-semibold text-xs bg-yellow-50 border-r border-gray-300">
              Total Purchase
            </th>
            <th className="px-2 py-2 border-r border-gray-300 text-center text-[11px] bg-gray-50">
              1st Week
            </th>
            <th className="px-2 py-2 border-r border-gray-300 text-center text-[11px] bg-gray-50">
              2nd Week
            </th>
            <th className="px-2 py-2 border-r border-gray-300 text-center text-[11px] bg-gray-50">
              3rd Week
            </th>
            <th className="px-2 py-2 border-r border-gray-300 text-center text-[11px] bg-gray-50">
              4th Week
            </th>
            <th className="px-2 py-2 border-r border-gray-300 text-center text-[11px] bg-gray-50">
              5th Week
            </th>
            <th className="px-3 py-2 text-center font-semibold text-xs bg-pink-300 border-r border-gray-300">
              Total Used
            </th>
            <th className="px-3 py-2 text-center font-semibold text-xs bg-pink-300 border-r border-gray-300">
              Closing Qty
            </th>
          </tr>
        </thead>

        <tbody>
          {groupedProducts.map(({ parent, products: parentProducts }) => {
            const isParentExpanded = expandedCategories.has(String(parent.id));

            return (
              <React.Fragment key={`parent-${parent.id}`}>
                <tr className="bg-gray-200 border-b border-gray-300 text-gray-900 font-bold">
                  <td className="px-3 py-2.5 border-r border-gray-200 text-center"></td>
                  <td
                    className="px-3 py-2 border-r border-gray-200 pl-4 font-medium text-gray-800"
                    colSpan={14}
                  >
                    <button
                      onClick={() => toggleExpand(parent.id)}
                      className="flex items-center gap-2 text-left w-full font-semibold text-gray-900"
                    >
                      {isParentExpanded ? (
                        <ChevronDown className="w-4 h-4 text-blue-600" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-gray-600" />
                      )}
                      <span>
                        {parent.name ||
                          parentProducts[0]?.itemName ||
                          "Unknown Category"}
                      </span>
                      <span className="text-xs bg-gray-300 px-1.5 py-0.5 rounded-full font-normal text-gray-600 ml-2">
                        {parentProducts.length} items
                      </span>
                    </button>
                  </td>
                </tr>

                {isParentExpanded && parentProducts.length === 0 && (
                  <tr className="border-b border-gray-200 bg-white italic text-gray-400 text-xs">
                    <td className="px-3 py-2 border-r border-gray-200"></td>
                    <td
                      className="px-3 py-2 border-r border-gray-200 pl-8"
                      colSpan={14}
                    >
                      No products found under this category.
                    </td>
                  </tr>
                )}

                {isParentExpanded &&
                  parentProducts.map((product, index) => {
                    const closingQty =
                      product.closing_qty ??
                      product.closingQty ??
                      calculateClosingQty(product);

                    const isDeletable = canDeleteProduct(product);
                    const productPrice = product.price || 0;
                    const openingQty =
                      product.opening_qty || product.openingQty || 0;

                    const safeProductKey =
                      product.id ||
                      product.monthly_stock_id ||
                      `prod-${parent.id}-${product.category_id || index}-${index}`;

                    return (
                      <tr
                        key={safeProductKey}
                        className="border-b border-gray-200 hover:bg-blue-50/20 bg-white text-gray-600"
                      >
                        <td className="px-3 py-2 text-center border-r border-gray-200 text-xs text-gray-400">
                          {index + 1}
                        </td>

                        <td className="px-3 py-2 border-r border-gray-200 pl-8 font-medium text-gray-800">
                          <div className="flex items-center gap-2">
                            <span className="text-gray-900 font-medium">
                              {product.displayChildName ||
                                product.itemName ||
                                "No Name"}
                            </span>
                            {isAtMinimumThreshold(product) && (
                              <AlertTriangle className="w-4 h-4 text-yellow-600 inline ml-1" />
                            )}
                          </div>
                        </td>

                        <td className="px-3 py-2 text-center border-r border-gray-200 font-bold text-blue-600">
                          {Number(productPrice).toLocaleString()}
                        </td>
                        <td className="px-3 py-2 text-center border-r border-gray-200">
                          {openingQty}
                        </td>
                        <td className="px-3 py-2 text-center border-r border-gray-200 bg-blue-50/20">
                          {product.purchase_qty_1st ||
                            product.purchaseQty1st ||
                            0}
                        </td>
                        <td className="px-3 py-2 text-center border-r border-gray-200 bg-blue-50/20">
                          {product.purchase_qty_2nd ||
                            product.purchaseQty2nd ||
                            0}
                        </td>
                        <td className="px-3 py-2 text-center border-r border-gray-200 bg-blue-50/20">
                          {product.purchase_qty_3rd ||
                            product.purchaseQty3rd ||
                            0}
                        </td>
                        <td className="px-3 py-2 text-center border-r border-gray-200 font-semibold bg-yellow-50/30">
                          {calculateTotalPurchase(product)}
                        </td>
                        <td className="px-3 py-2 text-center border-r border-gray-200">
                          {product.used_qty_1st_week ||
                            product.usedQty1stWeek ||
                            0}
                        </td>
                        <td className="px-3 py-2 text-center border-r border-gray-200">
                          {product.used_qty_2nd_week ||
                            product.usedQty2ndWeek ||
                            0}
                        </td>
                        <td className="px-3 py-2 text-center border-r border-gray-200">
                          {product.used_qty_3rd_week ||
                            product.usedQty3rdWeek ||
                            0}
                        </td>
                        <td className="px-3 py-2 text-center border-r border-gray-200">
                          {product.used_qty_4th_week ||
                            product.usedQty4thWeek ||
                            0}
                        </td>
                        <td className="px-3 py-2 text-center border-r border-gray-200">
                          {product.used_qty_5th_week ||
                            product.usedQty5thWeek ||
                            0}
                        </td>
                        <td className="px-3 py-2 text-center border-r border-gray-200 font-semibold bg-yellow-50/30">
                          {calculateTotalUsed(product)}
                        </td>
                        <td className="px-3 py-2 text-center border-r border-gray-200 font-bold bg-green-50/30">
                          {closingQty}
                        </td>

                        <td className="px-3 py-2 text-center border-l border-gray-300">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() =>
                                router.push(
                                  `/stock/${year}/${monthId}/edit/${product.id}`,
                                )
                              }
                              disabled={!canEdit}
                              className="p-1 text-blue-600 hover:text-blue-800 disabled:opacity-40"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>

                            {/* 🎯 ပြင်ဆင်လိုက်သော Delete Button */}
                            <button
                              onClick={() => onDeleteClick(product.id)}
                              disabled={!isDeletable}
                              className="p-1 text-red-600 hover:text-red-800 disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>

      {/* 🎯 ၄။ သင့်ရဲ့ လှပတဲ့ ConfirmModal အား ဇယားအောက်ခြေတွင် ချိတ်ဆက်ခြင်း */}
      <ConfirmModal
        open={modalOpen}
        title="Are you sure you want to delete this product?"
        message="If you delete this product, all related records in the system will be permanently removed."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={onConfirmDelete}
        onCancel={() => {
          setModalOpen(false);
          setActiveProductId(null);
        }}
      />
    </div>
  );
}
