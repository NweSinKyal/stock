"use client";

import { BarChart3, Calendar, ChevronDown, Bell } from "lucide-react";
import { useState, useMemo, useEffect, useRef } from "react";
import {
  getReportDateBound,
  getReportAnalytics,
  getRecentPurchases,
} from "@/lib/api";
import PageLoading from "@/components/pageLoader";
import { getCategoryColor } from "@/lib/utils/colors";
import MonthlyConsumptionChart from "@/components/reports/MonthlyConsumptionChart";
import CategorySpendingChart from "@/components/reports/CategorySpendingChart";
import PurchaseVsUsageChart from "@/components/reports/PurchaseVsUsageChart";

const generatePeriods = (data) => {
  if (!data) return [];

  const { minYear, minMonth, maxYear, maxMonth } = data;
  const periods = [];

  for (let year = maxYear; year >= minYear; year--) {
    const isH2Valid =
      (year < maxYear || (year === maxYear && maxMonth >= 7)) &&
      (year > minYear || (year === minYear && minMonth <= 12));

    if (isH2Valid) {
      periods.push({
        label: `Jul ${year} - Dec ${year}`,
        start: `${year}-07-01`,
        end: `${year}-12-31`,
        key: `${year}-H2`,
      });
    }

    const isH1Valid =
      (year < maxYear || (year === maxYear && maxMonth >= 1)) &&
      (year > minYear || (year === minYear && minMonth <= 6));

    if (isH1Valid) {
      periods.push({
        label: `Jan ${year} - Jun ${year}`,
        start: `${year}-01-01`,
        end: `${year}-06-30`,
        key: `${year}-H1`,
      });
    }
  }

  return periods;
};

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ReportsPage() {
  const [datePeriods, setDatePeriods] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const [isLoadingBounds, setIsLoadingBounds] = useState(true);

  const [reportData, setReportData] = useState(null);
  const [isLoadingReport, setIsLoadingReport] = useState(false);

  const [recentPurchases, setRecentPurchases] = useState([]);
  const [isLoadingPurchases, setIsLoadingPurchases] = useState(false);

  const [showRedDot, setShowRedDot] = useState(() => {
    if (typeof window !== "undefined") {
      const hasSeen = localStorage.getItem("hasSeenRecentPurchases");
      return hasSeen !== "true";
    }
    return false;
  });

  useEffect(() => {
    if (showRedDot) {
      localStorage.setItem("hasSeenRecentPurchases", true);
    }
  }, [showRedDot]);

  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  useEffect(() => {
    async function loadDateBounds() {
      try {
        const response = await getReportDateBound();

        if (response.success && response.date) {
          const generatedOptions = generatePeriods(response.date);
          setDatePeriods(generatedOptions);

          if (generatedOptions.length > 0) {
            setSelectedPeriod(generatedOptions[0]);
          } else {
            setSelectedPeriod(null);
          }
        } else {
          setDatePeriods([]);
          setSelectedPeriod(null);
        }
      } catch (err) {
        setDatePeriods([]);
        setSelectedPeriod(null);
        console.error("Error setting up dynamic periods:", err);
      } finally {
        setIsLoadingBounds(false);
      }
    }

    loadDateBounds();
  }, []);

  useEffect(() => {
    async function fetchPurchases() {
      setIsLoadingPurchases(true);
      try {
        const res = await getRecentPurchases();
        if (res.success) {
          setRecentPurchases(res.data);
        }
      } catch (err) {
        console.error("Error setting up recent purchase:", err);
      } finally {
        setIsLoadingPurchases(false);
      }
    }

    fetchPurchases();
  }, [selectedPeriod]);

  useEffect(() => {
    if (!selectedPeriod) return;

    async function fetchAnalytics() {
      setIsLoadingReport(true);
      try {
        const res = await getReportAnalytics(
          selectedPeriod.start,
          selectedPeriod.end,
        );
        if (res.success) {
          setReportData(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoadingReport(false);
      }
    }

    fetchAnalytics();
  }, [selectedPeriod]);

  const handlePeriodChange = (period) => {
    setSelectedPeriod(period);
    setIsDropdownOpen(false);
  };

  const months = reportData?.barMonths || [];
  const categories = reportData?.categories || [];

  const chart1_lineData = reportData?.chart1?.lineData || [];

  const chart2_donutSegments = useMemo(() => {
    const spendingData = reportData?.chart2?.lineData || [];
    const totals = {};
    let grandTotal = 0;

    categories.forEach((cat) => {
      totals[cat] = 0;
    });

    spendingData.forEach((monthObj) => {
      categories.forEach((cat) => {
        const val = parseFloat(monthObj[cat] || 0);
        totals[cat] += val;
        grandTotal += val;
      });
    });

    let currentAngle = 0;
    return categories.map((cat, index) => {
      const value = totals[cat] || 0;
      const pct = grandTotal > 0 ? (value / grandTotal) * 100 : 0;
      const angle = (pct / 100) * 360;
      const startAngle = currentAngle;
      currentAngle += angle;
      return {
        label: cat,
        color: getCategoryColor(index, categories.length),
        rawVal: value,
        value: value.toLocaleString("en-US", {
          style: "currency",
          currency: "MMK",
          maximumFractionDigits: 0,
        }),
        pct: `${pct.toFixed(1)}%`,
        startAngle,
        endAngle: currentAngle,
      };
    });
  }, [reportData, categories]);

  const totalSpendingFormatted = useMemo(() => {
    const total = chart2_donutSegments.reduce((sum, item) => {
      const num = parseFloat(item.value.replace(/[^0-9.-]+/g, "")) || 0;
      return sum + num;
    }, 0);
    return `${total.toLocaleString()}`;
  }, [chart2_donutSegments]);

  const chart4_groupedData = useMemo(() => {
    const usageData = reportData?.chart1?.lineData || [];
    const purchaseData = reportData?.chart4?.lineData || [];

    const items = months.map((month, idx) => {
      let totalUsage = 0;
      let totalPurchase = 0;

      categories.forEach((cat) => {
        totalUsage += usageData[idx]?.[cat] || 0;
        totalPurchase += purchaseData[idx]?.[cat] || 0;
      });

      return {
        month: month,
        purchase: totalPurchase,
        usage: totalUsage,
      };
    });

    return items;
  }, [reportData, categories, months]);

  if (isLoadingBounds) return <PageLoading />;

  return (
    <div className="min-h-screen bg-[#F5F5F5] p-3 sm:p-4 lg:p-6">
      <div className="max-w-[1440px] mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] mb-6 px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-6 h-6 text-slate-600">
              <BarChart3 className="w-full h-full" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-semibold text-[#1C1B1F]">
                Report & Analytics
              </h1>
              <p className="text-xs sm:text-[13px] text-[#666666]">
                Insights across consumption, spending, valuation, and usage
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <div className="relative" ref={dropdownRef}>
              <div
                onClick={() =>
                  datePeriods.length > 0 && setIsDropdownOpen(!isDropdownOpen)
                }
                className="flex items-center justify-between gap-2 bg-[#F5F5F5] rounded-lg px-4 py-4 text-sm text-[#49454F] cursor-pointer hover:bg-gray-200 transition-colors w-full sm:w-auto"
              >
                <Calendar className="w-4 h-4" />
                <span className="text-[13px] font-medium">
                  {selectedPeriod ? selectedPeriod.label : "Select Period"}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#666666]" />
              </div>

              {isDropdownOpen && datePeriods.length > 0 && (
                <div className="absolute right-0 mt-1 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-1">
                  {datePeriods.map((period) => (
                    <button
                      key={period.key}
                      onClick={() => handlePeriodChange(period)}
                      className={`w-full text-left px-4 py-2 text-[13px] transition-colors hover:bg-slate-100 ${
                        selectedPeriod.key === period.key
                          ? "text-[#1B1C1F] font-semibold bg-slate-300/40"
                          : "text-[#49454F]"
                      }`}
                    >
                      {period.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {datePeriods.length === 0 || !selectedPeriod ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">
              No Analytic Available
            </h3>
            <p className="text-gray-500">
              There are no periods or months created yet. Please create a month
              in the Stock Mgt tab to generate report analytics.{" "}
            </p>
          </div>
        ) : (
          <div
            className={`transition-opacity duration-200 ${isLoadingReport ? "opacity-60 pointer-events-none" : "opacity-100"}`}
          >
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
              <MonthlyConsumptionChart
                data={chart1_lineData}
                categories={categories}
              ></MonthlyConsumptionChart>

              <CategorySpendingChart
                donutSegments={chart2_donutSegments}
                totalSpendingFormatted={totalSpendingFormatted}
              ></CategorySpendingChart>

              <PurchaseVsUsageChart
                data={chart4_groupedData}
              ></PurchaseVsUsageChart>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-5 lg:p-6 flex flex-col">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="relative">
                      <Bell className="w-5 h-5 text-slate-600" />
                      {showRedDot && (
                        <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-[#1C1B1F]">
                      Recent Purchases
                    </h3>
                  </div>
                  <span className="text-[11px] font-medium text-white bg-slate-600 rounded px-2 py-0.5">
                    Notification
                  </span>
                </div>
                <p className="text-[12px] text-[#666666] mb-4">
                  Last 5 purchase orders placed
                </p>
                <div
                  className={`flex-1 divide-y divide-gray-100 transition-opacity duration-200 ${isLoadingPurchases ? "opacity-50" : "opacity-100"}`}
                >
                  {recentPurchases.length === 0 ? (
                    <div className="flex items-center justify-center h-full py-12 text-xs text-[#999999]">
                      No Purchase Records found.
                    </div>
                  ) : (
                    recentPurchases.map((purchase) => (
                      <div
                        key={purchase.id}
                        className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="text-sm font-medium text-[#1C1B1F]">
                            {purchase.categoryName}
                          </span>
                          <span className="text-[11px] text-[#999999]">
                            {formatDate(purchase.purchase_date)} &middot; Qty:
                            {purchase.quantity.toLocaleString()}
                          </span>
                        </div>
                        <span className="text-sm font-semibold text-[#1C1B1F]">
                          {purchase.net_price.toLocaleString()} MMK
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cards Grid */}
      </div>
    </div>
  );
}
