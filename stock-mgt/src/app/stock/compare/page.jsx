"use client";

import React, { useState, useEffect, Fragment } from "react";
import { toast } from "sonner";
import { ArrowLeft, Calendar, ChevronDown, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  MONTHS,
  fetchComparisonData,
  getInitialComparisonData,
  validateSelection,
} from "@/services/compare-stock.service";
export default function CompareStockPage() {
  const router = useRouter();
  // State
  const [years, setYears] = useState([]);
  const [month1Year, setMonth1Year] = useState("");
  const [month1Month, setMonth1Month] = useState("");
  const [month2Year, setMonth2Year] = useState("");
  const [month2Month, setMonth2Month] = useState("");
  const [comparisonData, setComparisonData] = useState([]);
  const [selectedMonths, setSelectedMonths] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState(new Set());
  const [groupedData, setGroupedData] = useState({});

  // Load initial data on page load
  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoading(true);
      try {
        console.log("🔄 Loading initial data...");
        const data = await getInitialComparisonData();
              console.log("✅ Data loaded:", data);
         if (!data || Object.keys(data).length === 0) {
        console.warn("⚠️ Data is empty!");
      }
        setYears(data.years);
        setMonth1Year(data.defaultRange.startYear);
        setMonth1Month(data.defaultRange.startMonth);
        setMonth2Year(data.defaultRange.endYear);
        setMonth2Month(data.defaultRange.endMonth);
        setSelectedMonths(data.selectedMonths);
        setComparisonData(data.comparisonData);
        setGroupedData(data.groupedData);
        setExpandedCategories(data.allCategories);
      } catch (err) {
        toast.error(err.message || "Failed to load comparison data");
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, []);
  // ✅ Handle Compare - Main function with delay
  const handleCompare = async () => {
    // Validate selection
    const validation = validateSelection(
      month1Year,
      month1Month,
      month2Year,
      month2Month,
    );
    setIsLoading(true);

    try {
      const data = await fetchComparisonData(
        month1Year,
        month1Month,
        month2Year,
        month2Month,
      );

      setSelectedMonths(data.selectedMonths);
      setComparisonData(data.comparisonData);
      setGroupedData(data.groupedData);
      setExpandedCategories(data.allCategories);
    } catch (err) {
      toast.error(
        <span className="flex items-center justify-between w-full gap-4">
          <span>{err.message || "Failed to load comparison data"}</span>
          <button
            onClick={() => toast.dismiss()}
            className="w-7 h-7 flex items-center justify-center shrink-0 p-1 transition-colors rounded-full hover:bg-white text-red-600 -translate-y-5"
            aria-label="Close toast"
          >
            ✕
          </button>
        </span>,
        { duration: 4000 },
      );
    } finally {
      setIsLoading(false);
    }
  };
  const toggleCategory = (categoryName) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryName)) {
      newExpanded.delete(categoryName);
    } else {
      newExpanded.add(categoryName);
    }
    setExpandedCategories(newExpanded);
  };

  return (
    <div className="p-8">
      <div className="max-w-400 mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => router.push("/stock/current")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-2 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Stock</span>
          </button>
          <h1 className="text-3xl font-bold text-gray-800">Compare Stock</h1>
          <p className="text-gray-600 mt-2">
            Select two months to compare stock data side by side
          </p>
        </div>

        {/* Date Range Selector */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-500" />
            Select Date Range
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:items-end gap-4">
            {/* Start Date */}
            <div className="flex-1 max-w-sm">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                START DATE
              </label>
              <div className="grid grid-cols-5 gap-2">
                <select
                  value={month1Year}
                  onChange={(e) => setMonth1Year(e.target.value)}
                  className="col-span-2 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
                <select
                  value={month1Month}
                  onChange={(e) => setMonth1Month(e.target.value)}
                  className="col-span-3 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
                >
                  {MONTHS.map((month) => (
                    <option key={month.id} value={month.id}>
                      {month.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* End Date */}
            <div className="flex-1 max-w-sm">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                END DATE
              </label>
              <div className="grid grid-cols-5 gap-2">
                <select
                  value={month2Year}
                  onChange={(e) => setMonth2Year(e.target.value)}
                  className="col-span-2 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
                <select
                  value={month2Month}
                  onChange={(e) => setMonth2Month(e.target.value)}
                  className="col-span-3 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
                >
                  {MONTHS.map((month) => (
                    <option key={month.id} value={month.id}>
                      {month.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Compare Button */}
            <div className="w-full lg:w-auto mt-2 lg:mt-0">
              <button
                onClick={handleCompare}
                disabled={isLoading}
                className="w-full lg:w-auto lg:min-w-36 px-6 py-2.5 bg-blue-600 text-white rounded-xl active:scale-[0.98] transition-all font-medium text-sm h-11 flex items-center justify-center disabled:bg-gray-400 disabled:text-gray-100 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Loading...</span>
                  </div>
                ) : (
                  "Compare"
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Results Table */}
        {selectedMonths.length > 0 && (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6 border-b border-gray-100 bg-white">
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-lg font-bold text-gray-900">
                  Comparison Results
                </h2>
                <div className="flex items-center gap-1.5 text-xs text-gray-600 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Comparing {selectedMonths.length} months
                </div>
              </div>
            </div>

            <div className="overflow-x-auto relative">
              <div className="min-w-max">
                <table className="w-full text-sm border-collapse relative">
                  <thead className="sticky top-0 z-30 bg-white">
                    <tr className="bg-gray-100 border-b border-gray-300">
                      <th
                        rowSpan={2}
                        className="px-4 py-3 text-left font-semibold text-gray-700 border-r-2 border-gray-400 sticky left-0 bg-gray-100 z-40 min-w-15"
                      >
                        No
                      </th>
                      <th
                        rowSpan={2}
                        className="px-4 py-3 text-left font-semibold text-gray-700 border-r-2 border-gray-400 sticky left-15 bg-gray-100 z-40 min-w-62.5"
                      >
                        Item Description
                      </th>
                      {selectedMonths.map((month, index) => (
                        <th
                          key={index}
                          colSpan={3}
                          className="px-4 py-3 text-center font-semibold text-gray-700 border-r-2 border-gray-400 bg-linear-to-b from-blue-50 to-gray-50"
                        >
                          <div className="font-bold text-base">
                            {month.monthName}
                          </div>
                          <div className="text-xs font-normal text-gray-500">
                            {month.year}
                          </div>
                        </th>
                      ))}
                    </tr>
                    <tr className="bg-gray-50 border-b-2 border-gray-400">
                      {selectedMonths.map((month, monthIndex) => (
                        <Fragment key={monthIndex}>
                          <th className="px-3 py-2 text-center text-xs font-semibold text-red-700 border-r border-gray-300 bg-red-50 min-w-22.5">
                            <span>📉</span> Used Qty
                          </th>
                          <th className="px-3 py-2 text-center text-xs font-semibold text-blue-700 border-r border-gray-300 bg-blue-50 min-w-22.5">
                            <span>📦</span> Purchase Qty
                          </th>
                          <th className="px-3 py-2 text-center text-xs font-semibold text-green-700 border-r-2 border-gray-400 bg-green-50 min-w-25">
                            <span>💰</span>Purchase Price
                          </th>
                        </Fragment>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.keys(groupedData).length === 0 ? (
                      <tr>
                        <td
                          colSpan={2 + selectedMonths.length * 3}
                          className="px-4 py-12 text-center text-gray-500"
                        >
                          <div className="flex flex-col items-center gap-2">
                            <Calendar className="w-12 h-12 text-gray-400" />
                            <p>No data available for the selected date range</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      Object.entries(groupedData).map(
                        ([parentCategory, items]) => {
                          const isExpanded =
                            expandedCategories.has(parentCategory);
                          return (
                            <Fragment key={parentCategory}>
                              <tr className="bg-linear-to-r from-blue-100 to-blue-50 border-b-2 border-blue-300 hover:from-blue-200 hover:to-blue-100 transition-colors">
                                <td className="px-4 py-3 sticky left-0 z-20 bg-linear-to-r from-blue-100 to-blue-50 border-r border-gray-300">
                                  <button
                                    onClick={() =>
                                      toggleCategory(parentCategory)
                                    }
                                    className="flex items-center gap-2 font-bold text-gray-800 text-base"
                                  >
                                    {isExpanded ? (
                                      <ChevronDown className="w-5 h-5 text-blue-600" />
                                    ) : (
                                      <ChevronRight className="w-5 h-5 text-blue-600" />
                                    )}
                                  </button>
                                </td>
                                <td className="px-4 py-3 sticky left-15 z-20 bg-linear-to-r from-blue-100 to-blue-50 border-r-2 border-gray-400">
                                  <span className="font-bold text-blue-900">
                                    {parentCategory}
                                  </span>
                                </td>
                                <td
                                  colSpan={selectedMonths.length * 3}
                                  className="bg-linear-to-r from-blue-100 to-blue-50"
                                ></td>
                              </tr>
                              {isExpanded &&
                                items.map((item, itemIndex) => (
                                  <tr
                                    key={`${parentCategory}_${itemIndex}`}
                                    className="border-b border-gray-200 hover:bg-blue-50/20 transition-colors"
                                  >
                                    <td className="px-4 py-3 text-center text-gray-600 border-r border-gray-300 sticky left-0 bg-white z-10 font-medium">
                                      {itemIndex + 1}
                                    </td>
                                    <td className="px-4 py-3 text-gray-800 border-r-2 border-gray-400 sticky left-15 bg-white z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                                      <div className="font-semibold">
                                        {item.itemDescription}
                                      </div>
                                    </td>
                                    {item.months.map(
                                      (monthData, monthIndex) => (
                                        <Fragment key={monthIndex}>
                                          <td className="px-3 py-3 text-center border-r border-gray-300 bg-white">
                                            {monthData.totalUsed > 0 ? (
                                              <span className="font-semibold text-red-700">
                                                {monthData.totalUsed}
                                              </span>
                                            ) : (
                                              <span className="text-gray-400">
                                                -
                                              </span>
                                            )}
                                          </td>
                                          <td className="px-3 py-3 text-center border-r border-gray-300 bg-white">
                                            {monthData.totalPurchase > 0 ? (
                                              <span className="font-semibold text-blue-700">
                                                {monthData.totalPurchase}
                                              </span>
                                            ) : (
                                              <span className="text-gray-400">
                                                -
                                              </span>
                                            )}
                                          </td>
                                          <td className="px-3 py-3 text-center border-r-2 border-gray-400 bg-white">
                                            {monthData.price > 0 ? (
                                              <span className="font-semibold text-green-700">
                                                {monthData.price.toLocaleString()}
                                              </span>
                                            ) : (
                                              <span className="text-gray-400">
                                                -
                                              </span>
                                            )}
                                          </td>
                                        </Fragment>
                                      ),
                                    )}
                                  </tr>
                                ))}
                            </Fragment>
                          );
                        },
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {Object.keys(groupedData).length > 0 && (
              <div className="p-4 bg-gray-50 border-t border-gray-200">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <span className="text-gray-600">
                      <strong>{Object.keys(groupedData).length}</strong>{" "}
                      categories
                    </span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-600">
                      <strong>{comparisonData.length}</strong> items
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-red-100 rounded"></div>
                      <span className="text-gray-600">Used</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-blue-100 rounded"></div>
                      <span className="text-gray-600">Purchase</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-green-100 rounded"></div>
                      <span className="text-gray-600">Price</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
