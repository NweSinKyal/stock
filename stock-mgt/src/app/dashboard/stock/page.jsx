import { Calendar, ChevronRight } from "lucide-react";
import Link from "next/link";
import { headers } from "next/headers";
import { getYears } from "@/lib/api";
export default async function Stock() {
  let years = [];
  let errorMessage = "";
  try {
    const reqHeaders = await headers();
    const host = reqHeaders.get("host") || "localhost:3000";
    const protocol = host.startsWith("localhost") ? "http" : "https";
    const baseUrl = `${protocol}://${host}`;

    years = await getYears(reqHeaders, baseUrl);
  } catch (error) {
    errorMessage =
      error.message ||
      "An unexpected error occurred while loading dashboard records.";
  }

  return (
    <div className="w-full px-8 md:px-12 py-8 min-h-screen bg-linear-to-br bg-slate-200  md:p-8 selection:bg-blue-500/10 p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-3">Dashboard</h2>
      <p className="text-sm font-medium text-gray-600 mb-6">
        Select a year to view monthly stock records
      </p>

      <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {errorMessage && (
          <div className="col-span-1 md:col-span-3 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
            {errorMessage}
          </div>
        )}

        {!errorMessage && years.length === 0 ? (
          <div className="col-span-1 md:col-span-2 lg:col-span-3 flex flex-col items-center justify-center p-12 bg-white border border-gray-200 rounded-2xl shadow-xs text-center">
            <div className="p-4 bg-blue-100 text-blue-600 rounded-lg mb-4 shadow-sm">
              <Calendar className="w-8 h-8" strokeWidth={2} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">
              No years yet
            </h3>
            <p className="text-gray-500 text-sm max-w-sm leading-relaxed">
              Create a month from the{" "}
              <span className="font-semibold text-lg text-gray-700">
                Stock Mgt
              </span>{" "}
              tab to get started.
            </p>
          </div>
        ) : (
          years.map((year) => (
            <div
              key={year}
              className="p-6 border border-gray-200 bg-white rounded-lg shadow-md hover:shadow-lg"
            >
              <div className="flex items-center mb-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Calendar className="text-blue-700"></Calendar>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 ml-3">
                  {year}
                </h3>
              </div>
              <Link
                href={`/dashboard/stock/${year}`}
                className="w-full bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors flex items-center justify-between rounded-lg"
              >
                View Months<ChevronRight size={18}></ChevronRight>
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
