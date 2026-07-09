"use client";

import React, { useState, useEffect, Fragment, useMemo } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  X,
  AlertCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { getStockComparisonReport } from "@/lib/api";

import { monthNames } from "@/lib/constant";

export default function CompareStockPage() {
  const router = useRouter();

  const [years, setYears] = useState([]);
  const [startYear, setStartYear] = useState("");
  const [startMonth, setStartMonth] = useState("");
  const [endYear, setEndYear] = useState("");
  const [endMonth, setEndMonth] = useState("");
  const [comparisonData, setComparisonData] = useState([]);
  const [selectedMonths, setSelectedMonths] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState(new Set());
  const [errorModal, setErrorModal] = useState({
    isOpen: false,
    message: "",
  });

  useEffect(() => {
    if (errorModal.isOpen) {
      const timer = setTimeout(() => {
        closeErrorModal();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [errorModal.isOpen]);

  const getYearValue = (y) => {
    if (!y) return "";
    let cleanYear = "";
    if (typeof y === "object") {
      cleanYear = String(y.year || y.value || y.yearNumber || "");
    } else {
      cleanYear = String(y);
    }
    return cleanYear.trim() === "year" ? "" : cleanYear.trim();
  };

  const openErrorModal = (message) => {
    setErrorModal({ isOpen: true, message });
  };

  const closeErrorModal = () => {
    setErrorModal({ isOpen: false, message: "" });
  };

  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoading(true);
      try {
        // 1. Calculate real  dates on the client side right away
        const now = new Date();
        const lastMonthDate = new Date(
          now.getFullYear(),
          now.getMonth() - 1,
          1,
        );

        const defaultStartYear = String(lastMonthDate.getFullYear());
        const defaultStartMonth = String(lastMonthDate.getMonth() + 1).padStart(
          2,
          "0",
        );
        const defaultEndYear = String(now.getFullYear());
        const defaultEndMonth = String(now.getMonth() + 1).padStart(2, "0");

        // Set state inputs immediately so the dropdowns reflect the active query matching values
        setStartYear(defaultStartYear);
        setStartMonth(defaultStartMonth);
        setEndYear(defaultEndYear);
        setEndMonth(defaultEndMonth);

        //  Fetch data directly using active parameters to ensure default data loads without button clicks
        const data = await getStockComparisonReport(
          defaultStartYear,
          defaultStartMonth,
          defaultEndYear,
          defaultEndMonth,
        );

        //  Extract and parse years returned from your database repository
        const cleanedYears = (data?.years || [])
          .map((y) => getYearValue(y))
          .filter(Boolean);

        // Ensure we preserve your custom database years (like 2025) while keeping current fallbacks safe
        if (cleanedYears.length > 0) {
          setYears(cleanedYears);
        } else {
          setYears([defaultStartYear, defaultEndYear]);
        }

        setComparisonData(data?.comparisonData || []);
        setSelectedMonths(data?.selectedMonths || []);

        if (data?.comparisonData && data.comparisonData.length > 0) {
          const allCategories = new Set(
            data.comparisonData.map(
              (item) => item.parentCategory || "Uncategorized",
            ),
          );
          setExpandedCategories(allCategories);
        }
      } catch (err) {
        console.error("UI Initial Load Error:", err);
        openErrorModal("Failed to parse initial data layout.");
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, []);

  const handleCompare = async () => {
    if (!startYear || !startMonth || !endYear || !endMonth) {
      openErrorModal("Please select all starting and ending dates.");
      return;
    }

    if (
      new Date(parseInt(startYear), parseInt(startMonth) - 1, 1) >
      new Date(parseInt(endYear), parseInt(endMonth) - 1, 1)
    ) {
      openErrorModal(
        "Invalid date range! End date must be after or equal to start date.",
      );
      return;
    }

    setIsLoading(true);

    try {
      const data = await getStockComparisonReport(
        startYear,
        startMonth,
        endYear,
        endMonth,
      );

      const dataToUse = data?.comparisonData || [];
      setComparisonData(dataToUse);
      setSelectedMonths(data?.selectedMonths || []);

      if (dataToUse && dataToUse.length > 0) {
        const allCategories = new Set(
          dataToUse.map((item) => item.parentCategory || "Uncategorized"),
        );
        setExpandedCategories(allCategories);
      } else {
        toast.info("No data found for the selected range.");
      }
    } catch (err) {
      console.error("Error handler caught:", err);
      openErrorModal(err.message || "Failed to load comparison data.");
      setComparisonData([]);
    } finally {
      setTimeout(() => {
        setIsLoading(false);
      }, 1000);
    }
  };

  const groupedData = useMemo(() => {
    return (comparisonData || []).reduce((acc, item) => {
      const categoryKey = item.parentCategory || "Uncategorized";
      if (!acc[categoryKey]) acc[categoryKey] = [];
      acc[categoryKey].push(item);
      return acc;
    }, {});
  }, [comparisonData]);

  const toggleCategory = (categoryName) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryName)) {
      newExpanded.delete(categoryName);
    } else {
      newExpanded.add(categoryName);
    }
    setExpandedCategories(newExpanded);
  };

  const getMonthData = (item, monthIndex) => {
    if (item.months && item.months.length > monthIndex) {
      return item.months[monthIndex];
    }
    return null;
  };

  const ErrorModal = () => {
    if (!errorModal.isOpen) return null;
    return (
      <div className="fixed top-4 right-4 z-[9999] max-w-sm w-full animate-in slide-in-from-top-4 duration-300">
        <div className="bg-red-50 rounded-xl border border-red-200/50 p-4 relative">
          <button
            onClick={closeErrorModal}
            className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-start gap-3 pl-2">
            <AlertCircle className="w-7 h-7 text-red-600 shrink-0" />
            <p className="text-sm text-red-600 font-medium leading-relaxed">
              {errorModal.message}
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-8 bg-slate-200 min-h-screen">
      <ErrorModal />
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <button
            onClick={() => router.push("/stock")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" /> <span>Back to Stock</span>
          </button>
          <h1 className="text-3xl font-bold text-gray-800">Compare Stock</h1>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:flex lg:items-end gap-4">
            <div className="flex-1 max-w-sm">
              <label className="block text-xs font-bold text-gray-500 mb-2">
                START DATE
              </label>
              <div className="grid grid-cols-5 gap-2">
                <select
                  value={startYear}
                  onChange={(e) => setStartYear(e.target.value)}
                  className="col-span-2 px-3 py-2.5 bg-gray-50 border rounded-xl text-sm cursor-pointer"
                >
                  {years.filter(Boolean).map((year, idx) => (
                    <option key={idx} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
                <select
                  value={startMonth}
                  onChange={(e) => setStartMonth(e.target.value)}
                  className="col-span-3 px-3 py-2.5 bg-gray-50 border rounded-xl text-sm cursor-pointer"
                >
                  {monthNames.map((name, index) => {
                    const monthId = String(index + 1).padStart(2, "0");
                    return (
                      <option key={monthId} value={monthId}>
                        {name}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="flex-1 max-w-sm">
              <label className="block text-xs font-bold text-gray-500 mb-2">
                END DATE
              </label>
              <div className="grid grid-cols-5 gap-2">
                <select
                  value={endYear}
                  onChange={(e) => setEndYear(e.target.value)}
                  className="col-span-2 px-3 py-2.5 bg-gray-50 border rounded-xl text-sm cursor-pointer"
                >
                  {years.filter(Boolean).map((year, idx) => (
                    <option key={idx} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
                <select
                  value={endMonth}
                  onChange={(e) => setEndMonth(e.target.value)}
                  className="col-span-3 px-3 py-2.5 bg-gray-50 border rounded-xl text-sm cursor-pointer"
                >
                  {monthNames.map((name, index) => {
                    const monthId = String(index + 1).padStart(2, "0");
                    return (
                      <option key={monthId} value={monthId}>
                        {name}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <button
              onClick={handleCompare}
              disabled={isLoading}
              className="px-6 py-2.5 bg-slate-600 text-white rounded-xl h-11 disabled:bg-gray-400 cursor-pointer"
            >
              {isLoading ? "Loading..." : "Compare"}
            </button>
          </div>
        </div>

        {/* Structural Grid View Table Layout */}
        {selectedMonths?.length > 0 && !isLoading && (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-separate border-spacing-0">
                <thead>
                  <tr className="bg-gray-100 border-gray-300">
                    <th
                      rowSpan={2}
                      className="px-4 py-3 z-30 text-left border-r border-gray-300 sticky left-0 bg-gray-100 min-w-[60px]"
                    >
                      No
                    </th>
                    <th
                      rowSpan={2}
                      className="px-4 py-3 z-30 text-left border-r-2 border-r-gray-300 bg-gray-100 sticky left-[60px] min-w-[250px]"
                    >
                      Item Description
                    </th>
                    {selectedMonths.map((month, index) => (
                      <th
                        key={index}
                        colSpan={3}
                        className="px-4 py-3 text-center border-r-2 border-r-gray-300 border-b border-b-gray-300 bg-blue-50/30"
                      >
                        <div className="font-bold">{month?.monthName}</div>
                        <div className="text-xs text-gray-500">
                          {month?.year}
                        </div>
                      </th>
                    ))}
                  </tr>
                  <tr className="bg-gray-100 border-b border-b-gray-300">
                    {selectedMonths.map((_, mIdx) => (
                      <Fragment key={mIdx}>
                        <th className="px-3 py-2 text-xs font-semibold text-red-400 border-r border-r-gray-300">
                          Used Qty
                        </th>
                        <th className="px-3 py-2 text-xs font-semibold text-blue-400 border-r border-r-gray-300">
                          Purchase Qty
                        </th>
                        <th className="px-3 py-2 text-xs font-semibold text-green-400 border-r-2 border-r-gray-300">
                          Purchase Price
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
                        No data found for the selected range.
                      </td>
                    </tr>
                  ) : (
                    (() => {
                      let globalRowNumber = 0;
                      return Object.entries(groupedData).map(
                        ([categoryKey, items]) => {
                          const isExpanded =
                            expandedCategories.has(categoryKey);
                          return (
                            <Fragment key={categoryKey}>
                              <tr
                                className="border-b border-gray-300 hover:bg-blue-50/20"
                                onClick={() => toggleCategory(categoryKey)}
                              >
                                <td className="px-4 py-3 sticky left-0 border-r border-b border-gray-300">
                                  <button>
                                    {isExpanded ? (
                                      <ChevronDown className="w-4 h-4" />
                                    ) : (
                                      <ChevronRight className="w-4 h-4" />
                                    )}
                                  </button>
                                </td>
                                <td className="px-4 py-3 sticky left-[60px] font-bold text-blue-900 z-20 border-r-2 border-b border-gray-300">
                                  {categoryKey}
                                </td>
                                <td
                                  colSpan={selectedMonths.length * 3}
                                  className="border-b border-gray-300"
                                ></td>
                              </tr>
                              {isExpanded &&
                                items.map((item, itemIndex) => {
                                  globalRowNumber++;
                                  return (
                                    <tr
                                      key={itemIndex}
                                      className="group border-b border-b-gray-300"
                                    >
                                      <td className="px-4 py-3 text-center border-r border-b border-gray-300 sticky left-0 group-hover:bg-blue-50 bg-white z-10">
                                        {globalRowNumber}
                                      </td>
                                      <td className="px-4 py-3 border-r-2 border-b border-gray-300 sticky left-[60px] group-hover:bg-blue-50 bg-white z-10 font-semibold">
                                        {item.itemDescription}
                                      </td>
                                      {selectedMonths.map((_, mIdx) => {
                                        const mData = getMonthData(item, mIdx);
                                        return (
                                          <Fragment key={mIdx}>
                                            <td className="px-3 py-3 text-center border-r border-b border-gray-300 text-red-700 font-medium group-hover:bg-blue-50 transition-colors">
                                              {mData?.totalUsed || "-"}
                                            </td>
                                            <td className="px-3 py-3 text-center border-r border-b border-gray-300 text-blue-700 font-medium group-hover:bg-blue-50 transition-colors">
                                              {mData?.totalPurchase || "-"}
                                            </td>
                                            <td className="px-3 py-3 text-center border-r-2 border-b border-gray-300 text-green-700 font-medium group-hover:bg-blue-50 transition-colors">
                                              {mData?.price?.toLocaleString() ||
                                                "-"}
                                            </td>
                                          </Fragment>
                                        );
                                      })}
                                    </tr>
                                  );
                                })}
                            </Fragment>
                          );
                        },
                      );
                    })()
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
