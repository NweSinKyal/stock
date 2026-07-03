"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { Loader2, Plus } from "lucide-react";
import ProductTable from "@/components/products/ProductTable";
import ProductFormModal from "@/components/products/ProductForm";

export default function PurchasesPage() {
  const [products, setProducts] = useState([]);
  const [isLoadingPage, setIsLoadingPage] = useState(true);

  const [categories, setCategories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const loadInitialData = async () => {
    try {
      const res = await fetch("/api/initial-stock-data");
      const result = await res.json();
      if (result.success) {
        setCategories(result.categories || []);
        setProducts(result.products || []);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load dashboard data.");
    } finally {
      setIsLoadingPage(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const handleOpenCreate = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (productData) => {
    setSelectedProduct(productData);
    console.log("real pds", productData);
    setIsModalOpen(true);
  };

  if (isLoadingPage) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="max-w-5xl mx-auto mt-10 space-y-4">
        {/* Header Block */}
        <div className="flex justify-between items-center bg-white p-5 rounded-xl shadow-sm border border-gray-200">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Product Stocks Ledger
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Manage and view active stock variations for this month
            </p>
          </div>
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>

        {/* 🌟 Tabular Content Render Layer */}
        <ProductTable products={products} onEdit={handleOpenEdit} />
      </div>

      {/* Reusable Form Modal Logic */}
      <ProductFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={selectedProduct}
        categories={categories}
        onSuccess={loadInitialData}
      />
    </div>
  );
}
