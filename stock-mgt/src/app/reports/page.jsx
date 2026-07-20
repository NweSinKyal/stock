"use client";

import { BarChart3, Calendar, ChevronDown, Download, Bell } from "lucide-react";
import { useState, useMemo, useEffect, useRef } from "react";
import {
  getReportDateBound,
  getReportAnalytics,
  getRecentPurchases,
} from "@/lib/api";
import PageLoading from "@/components/pageLoader";
import { toPng } from "html-to-image";

function getCategoryColor(index, total) {
  const hue = (index * 360) / total;
  return `hsl(${hue}, 70%, 55%)`;
}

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

function LegendRow({ categories }) {
  return (
    <div className="flex items-center gap-6">
      {categories.map((category, index) => {
        return (
          <div key={category} className="flex items-center gap-1.5">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{
                backgroundColor: getCategoryColor(index, categories.length),
              }}
            />
            <span className="text-xs text-[#666666]">{category}</span>
          </div>
        );
      })}
    </div>
  );
}

function YAxisLabels({ labels }) {
  return (
    <div className="flex flex-col justify-between h-full text-[10px] text-[#999999]">
      {labels.map((label) => (
        <span key={label}>{label}</span>
      ))}
    </div>
  );
}

function CardHeader({ title, badge }) {
  return (
    <div className="flex items-center justify-between mb-1">
      <h3 className="text-lg font-semibold text-[#1C1B1F]">{title}</h3>
      <span className="text-[11px] font-medium text-white bg-slate-600 rounded px-2 py-0.5">
        {badge}
      </span>
    </div>
  );
}

const PURCHASE_COLOR = "#FF8400";
const USAGE_COLOR = "#90CAF9";

function formatMMK(value) {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M MMK`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K MMK`;
  }
  return `${value} MMK`;
}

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

  const reportRef = useRef(null);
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

  const handleExport = async () => {
    if (!reportRef.current) return;

    try {
      const dataUrl = await toPng(reportRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });

      const link = document.createElement("a");
      link.download = `report-${selectedPeriod.key}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error(err);
    }
  };

  const months = reportData?.barMonths || [];
  const categories = reportData?.categories || [];
  const chartWidth = 560;
  const svgHeight = 252;
  const spacing = chartWidth / (months.length - 1);

  const chart1_lineData = reportData?.chart1?.lineData || [];
  const chart1_maxVal = useMemo(() => {
    if (chart1_lineData.length === 0) return 100;
    let max = 0;
    chart1_lineData.forEach((monthObj) => {
      categories.forEach((cat) => {
        const val = parseFloat(monthObj[cat] || 0);
        if (val > max) max = val;
      });
    });
    return max > 0 ? Math.ceil(max * 1.15) : 100;
  }, [chart1_lineData, categories]);

  const getCoordinates = (d, i, category) => {
    const x = chart1_lineData.length <= 1 ? chartWidth / 2 : i * spacing;
    const value = Number(d?.[category]);

    const safeValue = Number.isFinite(value) ? value : 0;

    const padding = 12;
    const usableHeight = svgHeight - padding * 2;

    const y =
      padding + usableHeight - (safeValue / chart1_maxVal) * usableHeight;

    return { x, y, value: safeValue };
  };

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
    return total >= 1000 ? `${(total / 1000).toFixed(1)}K` : `${total}MMK`;
  }, [chart2_donutSegments]);

  const dynamicConicGradient = useMemo(() => {
    if (chart2_donutSegments.length === 0) return "transparent";
    const gradientParts = chart2_donutSegments.map((segment) => {
      return `${segment.color} ${segment.startAngle}deg ${segment.endAngle}deg`;
    });
    return `conic-gradient(${gradientParts.join(", ")})`;
  }, [chart2_donutSegments]);

  const chart4_groupedData = useMemo(() => {
    const usageData = reportData?.chart1?.lineData || [];
    const purchaseData = reportData?.chart4?.lineData || [];

    let max = 0;
    const items = months.map((month, idx) => {
      let totalUsage = 0;
      let totalPurchase = 0;

      categories.forEach((cat) => {
        totalUsage += usageData[idx]?.[cat] || 0;
        totalPurchase += purchaseData[idx]?.[cat] || 0;
      });

      if (totalUsage > max) max = totalUsage;
      if (totalPurchase > max) max = totalPurchase;

      return {
        purchase: totalPurchase,
        usage: totalUsage,
      };
    });

    return { data: items, max: max > 0 ? Math.ceil(max * 1.1) : 100 };
  }, [reportData, categories, months]);

  if (isLoadingBounds) return <PageLoading />;

  return (
    <div className="min-h-screen bg-[#F5F5F5] p-3 sm:p-4 lg:p-6">
      <div ref={reportRef}>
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
                  className="flex items-center justify-between gap-2 bg-[#F5F5F5] rounded-lg px-3 py-2 text-sm text-[#49454F] cursor-pointer hover:bg-gray-200 transition-colors w-full sm:w-auto"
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

              <button
                onClick={handleExport}
                disabled={!selectedPeriod}
                className="flex items-center justify-center gap-2 bg-slate-600 text-white rounded-lg px-4 py-2 text-[13px] font-semibold hover:bg-slate-800 transition-colors cursor-pointer w-full sm:w-auto"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>

          {datePeriods.length === 0 || !selectedPeriod ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">
                No Analytic Available
              </h3>
              <p className="text-gray-500">
                There are no periods or months created yet. Please create a
                month in the Stock Mgt tab to generate report analytics.{" "}
              </p>
            </div>
          ) : (
            <div
              className={`transition-opacity duration-200 ${isLoadingReport ? "opacity-60 pointer-events-none" : "opacity-100"}`}
            >
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
                {/* Card 1 — Monthly Consumption Trend */}
                <div className="bg-white rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.04)] border border-gray-100 p-4 sm:p-5 lg:p-6">
                  <CardHeader title="Monthly Consumption Trend" badge="Line" />
                  <p className="text-[12px] text-[#666666] mb-3">
                    Sum of used_qty (Week 1–5) per category per month
                  </p>
                  <LegendRow categories={categories} />
                  <div className="mt-4 relative overflow-x-auto">
                    <div className="flex gap-1 h-[252px] min-w-[620px]">
                      <YAxisLabels
                        labels={[
                          String(chart1_maxVal),
                          String(Math.round(chart1_maxVal * 0.75)),
                          String(Math.round(chart1_maxVal * 0.5)),
                          String(Math.round(chart1_maxVal * 0.25)),
                          "0",
                        ]}
                      />
                      <div className="flex-1 relative overflow-visible mx-2">
                        <svg
                          className="absolute inset-0 w-full h-full overflow-visible"
                          viewBox={`0 0 ${chartWidth} ${svgHeight}`}
                          preserveAspectRatio="xMidYMid meet"
                        >
                          {[0, 63, 126, 189, 252].map((yVal, i) => (
                            <line
                              key={i}
                              x1="0"
                              y1={yVal}
                              x2={chartWidth}
                              y2={yVal}
                              stroke="#EEEEEE"
                              strokeWidth="1"
                            />
                          ))}
                          {categories.map((category, index) => {
                            const strokeColor = getCategoryColor(
                              index,
                              categories.length,
                            );
                            const shadowId = `shadow-${category.replace(/\s+/g, "-")}`;

                            const pathString = chart1_lineData
                              .map((d, i) => {
                                const { x, y } = getCoordinates(d, i, category);
                                return `${i === 0 ? "M" : "L"}${x},${y}`;
                              })
                              .join(" ");

                            return (
                              <g key={category}>
                                <defs>
                                  <filter id={shadowId}>
                                    <feDropShadow
                                      dx="0"
                                      dy="2"
                                      stdDeviation="3"
                                      floodColor={`${strokeColor}40`}
                                    />
                                  </filter>
                                </defs>

                                {chart1_lineData.length > 1 && (
                                  <path
                                    d={pathString}
                                    fill="none"
                                    stroke={strokeColor}
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                )}

                                {chart1_lineData.map((d, i) => {
                                  const { x, y } = getCoordinates(
                                    d,
                                    i,
                                    category,
                                  );

                                  return (
                                    <circle
                                      key={i}
                                      cx={x}
                                      cy={y}
                                      r="4"
                                      fill={strokeColor}
                                      stroke="none"
                                      strokeWidth="1.5"
                                    />
                                  );
                                })}
                              </g>
                            );
                          })}
                        </svg>
                      </div>
                    </div>

                    <div
                      className={`flex mt-1 ${months.length <= 1 ? "justify-center" : "justify-between"}`}
                      style={{
                        marginLeft: months.length <= 1 ? 0 : 40,
                        marginRight: months.length <= 1 ? 0 : 8,
                      }}
                    >
                      {months.map((m) => (
                        <span
                          key={m}
                          className="text-[10px] text-[#999999] text-center w-12"
                          style={{ width: 80 }}
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card 2 — Category Spending Breakdown */}
                <div className="bg-white rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.04)] border border-gray-100 p-4 sm:p-5 lg:p-6">
                  <CardHeader title="Category Spending Breakdown" badge="Pie" />
                  <p className="text-[12px] text-[#666666] mb-3">
                    Sum of purchases.net_price grouped by category
                  </p>
                  <div className="flex flex-col lg:flex-row items-center gap-6 mt-6">
                    <div className="relative shrink-0">
                      <div
                        className="w-[170px] h-[170px] sm:w-[210px] sm:h-[210px] lg:w-[240px] lg:h-[240px] rounded-full"
                        style={{
                          background: dynamicConicGradient,
                          mask: "radial-gradient(circle, transparent 55%, black 56%)",
                          WebkitMask:
                            "radial-gradient(circle, transparent 55%, black 56%)",
                        }}
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-sm sm:text-base lg:text-[18px] text-[#666666]">
                          MMK
                        </span>
                        <span className="text-xl sm:text-2xl lg:text-[28px] font-bold text-[#1C1B1F]">
                          {totalSpendingFormatted}
                        </span>
                        <span className="text-[12px] text-[#666666]">
                          Total Spend
                        </span>
                      </div>
                    </div>
                    <div className="w-full flex-1 space-y-4 max-h-[240px] overflow-y-auto pr-2">
                      {chart2_donutSegments.map((item) => (
                        <div
                          key={item.label}
                          className="flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-sm"
                              style={{ backgroundColor: item.color }}
                            />
                            <span className="text-sm text-[#1C1B1F]">
                              {item.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-sm font-medium text-[#1C1B1F]">
                              {item.value}
                            </span>
                            <span className="text-xs text-[#999999]">
                              {item.pct}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card 4 — Purchase vs Usage */}
                <div className="bg-white rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.04)] border border-gray-100 p-4 sm:p-5 lg:p-6">
                  <CardHeader title="Purchase vs Usage" badge="Bar" />
                  <p className="text-[12px] text-[#666666] mb-3">
                    Monthly purchases vs monthly usage per category
                  </p>
                  <div className="flex items-center gap-6 mb-3">
                    <div className="flex items-center gap-1.5">
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: PURCHASE_COLOR }}
                      />
                      <span className="text-xs text-[#666666]">Purchases</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: USAGE_COLOR }}
                      />
                      <span className="text-xs text-[#666666]">Usage</span>
                    </div>
                  </div>
                  <div className="mt-4 relative overflow-x-auto">
                    <div className="flex gap-3 h-[252px] relative min-w-[620px]">
                      <YAxisLabels
                        labels={[
                          String(chart4_groupedData.max),
                          String(Math.round(chart4_groupedData.max * 0.75)),
                          String(Math.round(chart4_groupedData.max * 0.5)),
                          String(Math.round(chart4_groupedData.max * 0.25)),
                          "0",
                        ]}
                      />
                      <div className="flex-1 relative">
                        <svg
                          className="absolute inset-0 w-full h-full"
                          viewBox={`0 0 ${chartWidth} 252`}
                          preserveAspectRatio="none"
                        >
                          {[0, 63, 126, 189, 252].map((yVal, i) => (
                            <line
                              key={i}
                              x1="0"
                              y1={yVal}
                              x2={chartWidth}
                              y2={yVal}
                              stroke="#EEEEEE"
                              strokeWidth="1"
                            />
                          ))}
                        </svg>

                        <div
                          className="flex items-end h-full px-2 justify-around absolute inset-0 pb-[2px]"
                          style={{ gap: 12 }}
                        >
                          {chart4_groupedData.data.map((d, i) => {
                            const pH =
                              (d.purchase / chart4_groupedData.max) * 240;
                            const uH = (d.usage / chart4_groupedData.max) * 240;
                            return (
                              <div
                                key={i}
                                className="flex items-end"
                                style={{ gap: 4 }}
                              >
                                <div
                                  className="w-[20px] rounded-t transition-all duration-300"
                                  style={{
                                    height: `${pH}px`,
                                    backgroundColor: PURCHASE_COLOR,
                                    borderTopLeftRadius: 3,
                                    borderTopRightRadius: 3,
                                  }}
                                />
                                <div
                                  className="w-[20px] rounded-t transition-all duration-300"
                                  style={{
                                    height: `${uH}px`,
                                    backgroundColor: USAGE_COLOR,
                                    borderTopLeftRadius: 3,
                                    borderTopRightRadius: 3,
                                  }}
                                />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                    <div
                      className="flex mt-2 justify-around"
                      style={{ marginLeft: 35 }}
                    >
                      {months.map((m) => (
                        <span
                          key={m}
                          className="text-[10px] text-[#999999] text-center"
                          style={{ width: 60 }}
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.04)] border border-gray-100 p-4 sm:p-5 lg:p-6 flex flex-col">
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
                            {formatMMK(purchase.net_price)}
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
    </div>
  );
}
