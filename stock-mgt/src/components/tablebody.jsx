"use client";

import { ChevronDown, ChevronRight, Pencil, Trash2 } from "lucide-react";
import React, { useState } from "react";

export default function StockTableBody({
  data = [],
  canEdit,
  canDelete,
  openDeleteModal,
}) {
  const [expandedCategories, setExpandedCategories] = useState(() => {
    const initialValues = {};
    data.forEach((parent) => {
      initialValues[parent.id] = true;
    });
    return initialValues;
  });

  const toggleCategory = (id) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <>
      <tbody>
        {data.length === 0 ? (
          <tr className="text-center text-gray-500">
            <td colSpan={14} className="p-8">
              No products added
            </td>
          </tr>
        ) : (
          data.map((parent) => {
            const isExpanded = !!expandedCategories[parent.id];
            return (
              <React.Fragment key={parent.id}>
                <tr
                  key={parent.id}
                  onClick={() => toggleCategory(parent.id)}
                  className="bg-gray-50 border-b border-gray-300"
                >
                  <td className="px-3 py-2 border-r border-gray-300"></td>
                  <td className="px-3 py-2 border-r border-gray-300 text-left">
                    <div className="flex items-center gap-2 font-bold text-gray-800">
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-gray-500"></ChevronDown>
                      ) : (
                        <ChevronRight className="w-4 h-4 text-gray-500"></ChevronRight>
                      )}
                      <span>{parent.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2  border-r border-gray-300"></td>
                  <td className="px-3 py-2  border-r border-gray-300"></td>
                  <td className="px-3 py-2  border-r border-gray-300"></td>
                  <td className="px-3 py-2  border-r border-gray-300"></td>
                  <td className="px-3 py-2  border-r border-gray-300"></td>
                  <td className="px-3 py-2  border-r border-gray-300 bg-yellow-50"></td>
                  <td className="px-3 py-2  border-r border-gray-300"></td>
                  <td className="px-3 py-2  border-r border-gray-300"></td>
                  <td className="px-3 py-2  border-r border-gray-300"></td>
                  <td className="px-3 py-2  border-r border-gray-300"></td>
                  <td className="px-3 py-2  border-r border-gray-300"></td>
                  <td className="px-3 py-2  border-r border-gray-300 bg-yellow-50"></td>
                  <td className="px-3 py-2  border-r border-gray-300 bg-yellow-50"></td>
                  <td className="px-3 py-2  border-r border-gray-300"></td>
                </tr>

                {isExpanded &&
                  parent.products.map((product, index) => (
                    <tr
                      key={product.id}
                      className="border-b border-gray-200 hover:bg-gray-50 "
                    >
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-gray-500">
                        {index + 1}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-gray-500">
                        {product.itemDescription}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-blue-600 font-bold">
                        {product.price}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-gray-500">
                        {product.openingQty}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-gray-500">
                        {product.p1}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-gray-500">
                        {product.p2}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-gray-500">
                        {product.p3}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 bg-yellow-50 text-red-600 font-bold">
                        {product.totalP}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-gray-500">
                        {product.w1}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-gray-500">
                        {product.w2}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-gray-500">
                        {product.w3}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-gray-500">
                        {product.w4}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-gray-500">
                        {product.w5}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 bg-yellow-50 text-red-600 font-bold">
                        {product.totalU}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 bg-yellow-50 text-red-600 font-bold">
                        {product.closing}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-gray-500">
                        <div className="flex justify-center gap-2">
                          <button
                            disabled={!canEdit}
                            className={`p-1 rounded-lg ${
                              canEdit
                                ? "hover:text-blue-500 hover:bg-gray-200 cursor-pointer"
                                : "cursor-not-allowed opacity-40"
                            }`}
                          >
                            <Pencil className="w-4 h-4"></Pencil>
                          </button>
                          <button
                            disabled={!canDelete}
                            onClick={() => {
                              if (
                                !canDelete ||
                                product.openingQty !== 0 ||
                                product.totalP !== 0
                              ) {
                                return;
                              }
                              openDeleteModal(
                                product.id,
                                product.itemDescription,
                              );
                            }}
                            className={`p-1 rounded-lg ${
                              canDelete &&
                              product.openingQty === 0 &&
                              product.totalP === 0
                                ? "hover:text-red-500 hover:bg-gray-200 cursor-pointer"
                                : "cursor-not-allowed opacity-40 pointer-events-none"
                            }`}
                          >
                            <Trash2 className="w-4 h-4"></Trash2>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </React.Fragment>
            );
          })
        )}
      </tbody>
    </>
  );
}
