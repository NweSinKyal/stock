import {
  getDateRepo,
  getChartData,
  getRecentPurchasesRepo,
} from "@/repositories/report-analytic.repo";
import { AppError } from "@/lib/errors";
import { monthNames } from "@/lib/constant";
import { da, it } from "zod/locales";
import { success } from "zod";

export const getDateService = async () => {
  try {
    const rows = await getDateRepo();

    if (!rows || rows.length === 0 || rows[0].minYear === null) {
      const now = new Date();
      return {
        minYear: now.getFullYear(),
        minMonth: 1,
        maxYear: now.getFullYear(),
        maxMonth: now.getMonth() + 1,
      };
    }

    return {
      success: true,
      date: {
        minYear: rows[0].minYear,
        minMonth: rows[0].minMonth,
        maxYear: rows[0].maxYear,
        maxMonth: rows[0].maxMonth,
      },
    };
  } catch (error) {
    if (error instanceof AppError) {
      return {
        success: false,
        error: { code: error.code, message: error.message },
      };
    }
    const now = new Date();
    return {
      success: false,
      date: {
        minYear: now.getFullYear() - 1,
        minMonth: 1,
        maxYear: now.getFullYear(),
        maxMonth: now.getMonth() + 1,
      },
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to retrieve month record",
        details: error.message,
      },
    };
  }
};

export async function getReportAnalyticsService(startDate, endDate) {
  try {
    const rawData = await getChartData(startDate, endDate);

    const monthlyGroups = {};
    const uniqueMonths = new Set();
    const categoriesSet = new Set();

    rawData.forEach((row) => {
      const yearMonthKey = `${row.year}-${String(row.month).padStart(2, "0")}`;
      uniqueMonths.add(yearMonthKey);

      if (row.category_name) {
        categoriesSet.add(row.category_name);
      }

      if (!monthlyGroups[yearMonthKey]) {
        monthlyGroups[yearMonthKey] = {
          monthLabel: `${monthNames[row.month - 1]} ${String(row.year).slice(-2)}`,
          consumption: {},
          spending: {},
          purchaseQty: {},
        };
      }

      monthlyGroups[yearMonthKey].consumption[row.category_name] =
        parseInt(row.total_used_qty, 10) || 0;
      monthlyGroups[yearMonthKey].spending[row.category_name] =
        parseFloat(row.total_spending) || 0.0;
      monthlyGroups[yearMonthKey].purchaseQty[row.category_name] =
        parseInt(row.total_purchased_qty, 10) || 0;
    });
    const categoriesList = Array.from(categoriesSet);
    const sortedMonthKeys = Array.from(uniqueMonths).sort();

    const barMonths = [];
    const chart1_lineData = [];
    const chart2_lineData = [];
    const chart4_lineData = [];

    sortedMonthKeys.forEach((key) => {
      const group = monthlyGroups[key];
      barMonths.push(group.monthLabel);

      const c1Point = {};
      const c2Point = {};
      const c4Point = {};

      categoriesList.forEach((category) => {
        c1Point[category] = group.consumption[category] || 0;
        c2Point[category] = group.spending[category] || 0.0;
        c4Point[category] = group.purchaseQty[category] || 0;
      });

      chart1_lineData.push(c1Point);
      chart2_lineData.push(c2Point);
      chart4_lineData.push(c4Point);
    });

    return {
      success: true,
      data: {
        barMonths,
        categories: categoriesList,
        chart1: { lineData: chart1_lineData },
        chart2: { lineData: chart2_lineData },
        chart4: { lineData: chart4_lineData },
      },
    };
  } catch (error) {
    console.error("Error in getReportAnalyticsService:", error);
    return {
      success: false,
      error: {
        code: "SERVICE_ERROR",
        message: "Failed to generate analytics report",
        details: error.message,
      },
    };
  }
}

export async function getRecentPurchasesService() {
  try {
    const rawPurchases = await getRecentPurchasesRepo(5);

    const formattedPurchases = rawPurchases.map((item) => ({
      id: String(item.id),
      categoryName: item.categoryName || "Unknown",
      quantity: parseInt(item.quantity, 10) || 0,
      net_price: parseFloat(item.net_price) || 0.0,
      purchase_date: new Date(item.purchase_date).toISOString(),
    }));

    return {
      success: true,
      data: formattedPurchases,
    };
  } catch (error) {
    console.error("Error in getRecentPurchasesService:", error);
    return {
      success: false,
      error: {
        code: "SERVICE_ERROR",
        message: "Failed to fetch recent purchases",
        details: error.message,
      },
    };
  }
}
