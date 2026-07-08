import { compareStockRepo } from "@/repositories/compare-stock.repo";

import { monthNames } from "@/lib/constant";

export function generateSelectedMonthsRange(
  startYear,
  startMonth,
  endYear,
  endMonth,
) {
  if (!startYear || !startMonth || !endYear || !endMonth) return [];
  const monthsRange = [];
  const start = new Date(parseInt(startYear), parseInt(startMonth) - 1, 1);
  const end = new Date(parseInt(endYear), parseInt(endMonth) - 1, 1);
  let current = new Date(start);

  while (current <= end) {
    const monthId = current.getMonth() + 1;
    const yearStr = String(current.getFullYear());
    // FIXED: Use the index from your imported array
    const nameStr = monthNames[current.getMonth()] || "";

    monthsRange.push({
      monthNumber: String(monthId).padStart(2, "0"),
      monthName: nameStr,
      year: yearStr,
    });

    current.setMonth(current.getMonth() + 1);
  }
  return monthsRange;
}

function getDynamicFallbackRange() {
  const now = new Date();

  // Current Month info
  const currentMonthNum = now.getMonth() + 1;
  const currentYearStr = String(now.getFullYear());

  // Last Month info
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthNum = lastMonthDate.getMonth() + 1;
  const lastMonthYearStr = String(lastMonthDate.getFullYear());

  const startMonth = String(lastMonthNum).padStart(2, "0");
  const endMonth = String(currentMonthNum).padStart(2, "0");

  const startMonthName = monthNames[lastMonthDate.getMonth()] || "Last Month";
  const endMonthName = monthNames[now.getMonth()] || "Current Month";

  return {
    defaultRange: {
      startYear: lastMonthYearStr,
      startMonth: startMonth,
      endYear: currentYearStr,
      endMonth: endMonth,
    },
    selectedMonths: [
      { monthName: startMonthName, year: lastMonthYearStr },
      { monthName: endMonthName, year: currentYearStr },
    ],
  };
}

export async function getAvailableYearsLayout() {
  const allYears = await compareStockRepo.getAvailableYears();
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();

  const yearList =
    allYears && allYears.length > 0 ? allYears : [String(currentYear)];
  const dynamicDefaults = getDynamicFallbackRange();

  return {
    success: true,
    years: yearList,
    defaultRange: dynamicDefaults.defaultRange,
    selectedMonths: dynamicDefaults.selectedMonths,
    comparisonData: [],
  };
}

export async function getStockComparisonReport(
  startYear,
  startMonth,
  endYear,
  endMonth,
) {
  const allYears = await compareStockRepo.getAvailableYears();
  const currentYear = String(new Date().getFullYear());
  const verifiedYears =
    allYears && allYears.length > 0 ? allYears : [currentYear];

  if (!startYear || !startMonth || !endYear || !endMonth) {
    const dynamicDefaults = getDynamicFallbackRange();

    try {
      const fallbackEndYear = dynamicDefaults.defaultRange.endYear;
      const fallbackEndMonth = dynamicDefaults.defaultRange.endMonth;
      const fallbackLastDay = new Date(
        fallbackEndYear,
        Number(fallbackEndMonth),
        0,
      ).getDate();
      const rows = await compareStockRepo.executeStockComparisonQuery(
        dynamicDefaults.defaultRange.startYear,
        dynamicDefaults.defaultRange.startMonth,
        fallbackEndYear,
        fallbackEndMonth,
        fallbackLastDay,
      );

      if (rows && rows.length > 0) {
        return processComparisonRows(
          rows,
          dynamicDefaults.defaultRange.startYear,
          dynamicDefaults.defaultRange.startMonth,
          dynamicDefaults.defaultRange.endYear,
          dynamicDefaults.defaultRange.endMonth,
          verifiedYears,
        );
      }
    } catch (e) {
      console.warn("Fallback query failed, using empty data array layout:", e);
    }

    return {
      success: true,
      years: verifiedYears,
      defaultRange: dynamicDefaults.defaultRange,
      selectedMonths: dynamicDefaults.selectedMonths,
      comparisonData: [],
    };
  }
  const explicitLastDay = new Date(endYear, Number(endMonth), 0).getDate();
  const rows = await compareStockRepo.executeStockComparisonQuery(
    startYear,
    startMonth,
    endYear,
    endMonth,
    explicitLastDay,
  );

  return processComparisonRows(
    rows,
    startYear,
    startMonth,
    endYear,
    endMonth,
    verifiedYears,
  );
}

function processComparisonRows(
  rows,
  startYear,
  startMonth,
  endYear,
  endMonth,
  verifiedYears,
) {
  const selectedMonths = generateSelectedMonthsRange(
    startYear,
    startMonth,
    endYear,
    endMonth,
  );
  const itemMap = new Map();

  rows.forEach((row) => {
    const category = row.category_name || "Uncategorized";
    const itemDesc = row.item_description || "No Description";
    const key = `${category}____${itemDesc}`;

    if (!itemMap.has(key)) {
      itemMap.set(key, {
        parentCategory: category,
        itemDescription: itemDesc,
        rawMonths: {},
      });
    }

    const totalUsed =
      Number(row.used_qty_1st_week || 0) +
      Number(row.used_qty_2nd_week || 0) +
      Number(row.used_qty_3rd_week || 0) +
      Number(row.used_qty_4th_week || 0) +
      Number(row.used_qty_5th_week || 0);
    const parsedPurchase = Number(row.total_purchase_qty || 0);
    const parsedPrice = Number(row.unit_price || 0);

    const mNumKey = String(row.month_num).padStart(2, "0");
    itemMap.get(key).rawMonths[`${row.year}-${mNumKey}`] = {
      totalUsed: totalUsed > 0 ? totalUsed : null,
      totalPurchase: parsedPurchase > 0 ? parsedPurchase : null,
      price: parsedPurchase > 0 && parsedPrice > 0 ? parsedPrice : null,
    };
  });

  const comparisonData = Array.from(itemMap.values()).map((item) => {
    const alignedMonths = selectedMonths.map((m) => {
      const lookupKey = `${m.year}-${m.monthNumber}`;
      return (
        item.rawMonths[lookupKey] || {
          totalUsed: null,
          totalPurchase: null,
          price: null,
        }
      );
    });

    return {
      parentCategory: item.parentCategory,
      itemDescription: item.itemDescription,
      months: alignedMonths,
    };
  });

  return {
    success: true,
    years: verifiedYears,
    selectedMonths,
    comparisonData,
  };
}
