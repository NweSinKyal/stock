import Link from "next/link";
import { ArrowLeft, CircleCheckBig, Plus } from "lucide-react";
import StockTable from "@/components/table";
import { headers } from "next/headers";
import { getStockTable } from "@/lib/api";

export default async function Month({ params }) {
  const { year, month } = await params;
  const currentMonthId = parseInt(month, 10);

  let targetYear;
  let targetMonth;
  let permissions = { canEdit: false, canDelete: false, canAdd: false };
  let tableData = [];
  let errorMessage = "";

  try {
    const reqHeaders = await headers();
    const host = reqHeaders.get("host") || "localhost:3000";
    const protocol = host.startsWith("localhost") ? "http" : "https";
    const baseUrl = `${protocol}://${host}`;

    const data = await getStockTable(currentMonthId, reqHeaders, baseUrl);
    targetYear = data.targetYear;
    targetMonth = data.targetMonth;
    permissions = data.permissions;
    tableData = data.tableData;
  } catch (error) {
    errorMessage =
      error.message ||
      "An unexpected error occurred while processing stock records.";
  }

  const monthName = {
    1: "January",
    2: "February",
    3: "March",
    4: "April",
    5: "May",
    6: "June",
    7: "July",
    8: "August",
    9: "September",
    10: "October",
    11: "November",
    12: "December",
  };

  return (
    <div className="w-full px-8 md:px-12 py-8 min-h-screen bg-linear-to-br bg-slate-200  md:p-8 selection:bg-blue-500/10 p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <Link
            href={`/dashboard/stock/${year}`}
            className="flex items-center gap-2 text-base text-gray-600 hover:text-gray-800 mb-2"
          >
            <ArrowLeft size={20} />
            Back to Months
          </Link>
          <h2 className="text-3xl font-bold text-gray-800">
            Stock Management - {targetYear}_{monthName[targetMonth]}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {permissions.canEdit && (
            <button className="flex px-4 py-2 gap-2 text-white bg-green-600 hover:bg-green-700 rounded-lg cursor-pointer">
              <CircleCheckBig />
              Stock Check
            </button>
          )}
          {permissions.canAdd && (
            <button className="flex px-4 py-2 gap-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer">
              <Plus />
              Add Product
            </button>
          )}
        </div>
      </div>

      <StockTable
        data={tableData}
        canEdit={permissions.canEdit}
        canDelete={permissions.canDelete}
        currentMonthId={currentMonthId}
      ></StockTable>
    </div>
  );
}
