import Link from "next/link";
import { ArrowLeft, Calendar, ChevronRight } from "lucide-react";
import { headers } from "next/headers";
import { getMonths } from "@/lib/api";
export default async function Year({ params }) {
  const { year } = await params;
  let months = [];
  let errorMessage = "";

  try {
    const reqHeaders = await headers();
    const host = reqHeaders.get("host") || "localhost:3000";
    const protocol = host.startsWith("localhost") ? "http" : "https";
    const baseUrl = `${protocol}://${host}`;
    months = await getMonths(year, reqHeaders, baseUrl);
  } catch (error) {
    errorMessage =
      error.message ||
      "An unexpected error occurred while loading monthly records.";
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
      <Link
        href="/dashboard/stock"
        className="flex items-center gap-2 text-lg text-gray-600 hover:text-gray-800 mb-2"
      >
        <ArrowLeft size={20} />
        Back to Years
      </Link>
      <h2 className="text-3xl font-bold text-gray-800 mb-2">{year} - Months</h2>
      <p className="text-gray-600 mb-6">Select a month to view stock records</p>

      <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {errorMessage && (
          <div className="col-span-3 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
            {errorMessage}
          </div>
        )}

        {!errorMessage && months.length === 0 ? (
          <div>Create a month from the Stock Mgt tab to get started.</div>
        ) : (
          months.map(({ id, month }) => (
            <div
              key={id}
              className="p-6 border border-gray-200 bg-white rounded-lg shadow-md hover:shadow-lg"
            >
              <div className="flex items-center mb-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <Calendar className="text-green-600"></Calendar>
                </div>
                <div className="flex flex-col ml-3">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {year}_{monthName[month]}
                  </h3>
                  <p className="text-sm text-gray-500">{monthName[month]}</p>
                </div>
              </div>
              <Link
                href={`/dashboard/stock/${year}/${id}`}
                className="w-full bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors flex items-center justify-between rounded-lg"
              >
                Manage Stock<ChevronRight size={18}></ChevronRight>
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
