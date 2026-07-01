"use client";

import StockTableBody from "./tablebody";
import DeleteStockModal from "./deleteStockModel";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteItem } from "@/lib/api";
export default function StockTable({
  data,
  canEdit,
  canDelete,
  currentMonthId,
}) {
  const router = useRouter();

  const [deleteStock, setDeleteStock] = useState({
    isOpen: false,
    id: null,
    description: "",
  });

  const openDeleteModal = (productId, itemDescription) => {
    setDeleteStock({
      isOpen: true,
      id: productId,
      description: itemDescription,
    });
  };

  const handleDelete = async () => {
    const targetId = deleteStock.id;
    setDeleteStock({ isOpen: false, id: null, description: "" });
    try {
      await deleteItem(currentMonthId, targetId);
      router.refresh();
    } catch (error) {
      console.error(error.message);
    }
  };
  return (
    <div className="w-full overflow-x-auto bg-white rounded-lg shadow-md">
      <DeleteStockModal
        isOpen={deleteStock.isOpen}
        itemName={deleteStock.description}
        onClose={() =>
          setDeleteStock({ isOpen: false, id: null, description: "" })
        }
        onConfirm={handleDelete}
      />

      <table className="w-full text-sm border-collapse border border-gray-300">
        <thead className="border-b border-gray-300">
          <tr className="bg-gray-100 border-b border-gray-300 text-gray-700">
            <th
              rowSpan={2}
              className="p-3 text-center font-semibold text-xs border-r border-gray-300"
            >
              Sr.
            </th>
            <th
              rowSpan={2}
              className="p-3 text-center font-semibold text-xs border-r border-gray-300"
            >
              Item Description
            </th>
            <th
              rowSpan={2}
              className="p-3 text-center font-semibold text-xs border-r border-gray-300"
            >
              Price
            </th>
            <th
              rowSpan={2}
              className="p-3 text-center font-semibold text-xs border-r border-gray-300"
            >
              Opening Qty
            </th>
            <th
              colSpan={3}
              className="px-3 py-2 text-center font-semibold text-xs bg-blue-50 border-r border-gray-300"
            >
              Purchasing Information
            </th>
            <th
              colSpan={6}
              className="px-3 py-2 text-center font-semibold text-xs bg-gray-50 border-r border-gray-300"
            >
              Checking Information
            </th>
            <th
              colSpan={2}
              className="px-3 py-2 text-center font-semibold text-xs bg-yellow-50 border-r border-gray-300"
            >
              Closing Information
            </th>
            <th
              rowSpan={2}
              className="px-3 py-2 text-center font-semibold text-xs border-r border-gray-300"
            >
              Action
            </th>
          </tr>
          <tr>
            <th className="p-2 text-center text-xs font-medium bg-blue-50 text-blue-600 border-r border-gray-200">
              1st time:Purchase Qty
            </th>
            <th className="p-2 text-center text-xs font-medium bg-blue-50 text-blue-600 border-r border-gray-200">
              2nd time:Purchase Qty
            </th>
            <th className="p-2 text-center text-xs font-medium bg-blue-50 text-blue-600 border-r border-gray-200">
              3rd time:Purchase Qty
            </th>
            <th className="p-2 text-center text-xs font-semibold bg-yellow-100 border-r border-gray-200">
              Total Purchase For This Month
            </th>
            <th className="p-2 text-center text-xs font-medium bg-gray-50 text-red-600 border-r border-gray-200">
              Used Qty 1st Week
            </th>
            <th className="p-2 text-center text-xs font-medium bg-gray-50 text-red-600 border-r border-gray-200">
              Used Qty 2nd Week
            </th>
            <th className="p-2 text-center text-xs font-medium bg-gray-50 text-red-600 border-r border-gray-200">
              Used Qty 3rd Week
            </th>
            <th className="p-2 text-center text-xs font-medium bg-gray-50 text-red-600 border-r border-gray-200">
              Used Qty 4th Week
            </th>
            <th className="p-2 text-center text-xs font-medium bg-gray-50 text-red-600 border-r border-gray-200">
              Used Qty 5th Week
            </th>
            <th className="p-2 text-center text-xs font-semibold bg-yellow-100 border-r border-gray-200">
              Total Used Qty
            </th>
            <th className="p-2 text-center text-xs font-semibold bg-yellow-100 border-r border-gray-200">
              Closing Qty
            </th>
          </tr>
        </thead>
        <StockTableBody
          data={data}
          canEdit={canEdit}
          canDelete={canDelete}
          currentMonthId={currentMonthId}
          openDeleteModal={openDeleteModal}
        ></StockTableBody>
      </table>
    </div>
  );
}
