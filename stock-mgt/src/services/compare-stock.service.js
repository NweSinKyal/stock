// service/compare-stock.js
import { getMonths, getProducts, getMonthlyStockProducts } from "@/lib/api";

export const MONTHS = [
  { id: "01", name: "January" },
  { id: "02", name: "February" },
  { id: "03", name: "March" },
  { id: "04", name: "April" },
  { id: "05", name: "May" },
  { id: "06", name: "June" },
  { id: "07", name: "July" },
  { id: "08", name: "August" },
  { id: "09", name: "September" },
  { id: "10", name: "October" },
  { id: "11", name: "November" },
  { id: "12", name: "December" },
];

// Calculate total purchase quantity from 3 purchases
export const calculateTotalPurchase = (product) => {
  return (product.purchaseQty1st || 0) + 
         (product.purchaseQty2nd || 0) + 
         (product.purchaseQty3rd || 0);
};

// Calculate total used quantity from 5 weeks
export const calculateTotalUsed = (product) => {
  return (product.usedQty1stWeek || 0) +
         (product.usedQty2ndWeek || 0) +
         (product.usedQty3rdWeek || 0) +
         (product.usedQty4thWeek || 0) +
         (product.usedQty5thWeek || 0);
};

// Map product from API format to app format
export const mapProductFromAPI = (item) => ({
  id: item.id,
  categoryName: item.category_name || item.category || "Uncategorized",
  itemDescription: item.description || item.item_description || "",
  purchaseQty1st: item.purchase_qty_1st || item.purchaseQty1st || 0,
  purchaseQty2nd: item.purchase_qty_2nd || item.purchaseQty2nd || 0,
  purchaseQty3rd: item.purchase_qty_3rd || item.purchaseQty3rd || 0,
  usedQty1stWeek: item.used_qty_1st_week || item.usedQty1stWeek || 0,
  usedQty2ndWeek: item.used_qty_2nd_week || item.usedQty2ndWeek || 0,
  usedQty3rdWeek: item.used_qty_3rd_week || item.usedQty3rdWeek || 0,
  usedQty4thWeek: item.used_qty_4th_week || item.usedQty4thWeek || 0,
  usedQty5thWeek: item.used_qty_5th_week || item.usedQty5thWeek || 0,
  price: item.price || item.unit_price || 0,
  unit: item.unit || "",
  remark: item.remark || "",
});

// Validate date range
export const isValidDateRange = (year1, month1, year2, month2) => {
  const date1 = new Date(parseInt(year1), parseInt(month1) - 1, 1);
  const date2 = new Date(parseInt(year2), parseInt(month2) - 1, 1);
  return date1 <= date2;
};

// Get months in range between start and end
export const getMonthsInRange = (startYear, startMonth, endYear, endMonth) => {
  const months = [];
  const startDate = new Date(parseInt(startYear), parseInt(startMonth) - 1, 1);
  const endDate = new Date(parseInt(endYear), parseInt(endMonth) - 1, 1);

  const current = new Date(startDate);
  while (current <= endDate) {
    const year = current.getFullYear();
    const month = String(current.getMonth() + 1).padStart(2, "0");
    const monthName = MONTHS.find((m) => m.id === month)?.name || "";
    months.push({ year: String(year), monthId: month, monthName });
    current.setMonth(current.getMonth() + 1);
  }

  return months;
};

// Get default date range (current month and previous month)
export const getDefaultDateRange = () => {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();
  
  const defaultPrev = new Date(currentYear, currentMonth - 1, 1);
  const defaultPrevYear = defaultPrev.getFullYear();
  const defaultPrevMonth = defaultPrev.getMonth() + 1;

  return {
    startYear: String(defaultPrevYear),
    startMonth: String(defaultPrevMonth).padStart(2, "0"),
    endYear: String(currentYear),
    endMonth: String(currentMonth + 1).padStart(2, "0"),
  };
};

// Get available years from months data
export const getAvailableYears = (months) => {
  const yearSet = new Set();
  months.forEach((m) => yearSet.add(m.year));
  return Array.from(yearSet).sort();
};

// ============================================
// 🆕 ပြင်ဆင်ထားတဲ့ Function
// ============================================

/**
 * 🔥 အသစ်: Month ID ကိုရှာတဲ့ function
 * months array ထဲက year နဲ့ month ကိုသုံးပြီး ID ရှာတယ်
 */
const findMonthId = (months, year, month) => {
  const found = months.find(
    (m) => m.year === parseInt(year) && m.month === parseInt(month)
  );
  return found?.id || null;
};

/**
 * 🔥 ပြင်ဆင်ထားတဲ့ Function: Products ကို month ID နဲ့ယူမယ်
 * getProducts() ကို မသုံးတော့ဘူး
 */
export async function fetchComparisonData(startYear, startMonth, endYear, endMonth) {
  // Validate date range
  if (!isValidDateRange(startYear, startMonth, endYear, endMonth)) {
    throw new Error("Invalid date range! End date must be after or equal to start date.");
  }

  // Get months in range
  const months = getMonthsInRange(startYear, startMonth, endYear, endMonth);

  // 🔥 အဆင့် ၁: လတွေအားလုံးကိုယူမယ် (month ID ရဖို့)
  const allMonths = await getMonths();
  console.log('📅 All months from API:', allMonths);

  // 🔥 အဆင့် ၂: လတစ်ခုချင်းစီအတွက် monthId ကိုရှာပြီး products ယူမယ်
  const monthsDataPromises = months.map(async (month) => {
    // Month ID ကိုရှာတယ်
    const monthId = findMonthId(allMonths, month.year, month.monthId);
    
    if (!monthId) {
      console.warn(`⚠️ Month ${month.year}-${month.monthId} not found in database`);
      return {
        year: month.year,
        monthId: month.monthId,
        monthName: month.monthName,
        products: [],
      };
    }

    try {
      // 🔥 /api/stock/monthly/[monthId] ကိုသုံးပြီး products ယူမယ်
      const monthData = await getMonthlyStockProducts(monthId);
      
      // monthData က products array ဖြစ်မယ်
      const products = Array.isArray(monthData) ? monthData : 
                       (monthData?.products || monthData?.data || []);
      
      return {
        year: month.year,
        monthId: month.monthId,
        monthName: month.monthName,
        products: products.map(mapProductFromAPI),
      };
    } catch (error) {
      console.error(`Error fetching products for month ${monthId}:`, error);
      return {
        year: month.year,
        monthId: month.monthId,
        monthName: month.monthName,
        products: [],
      };
    }
  });

  const monthsData = await Promise.all(monthsDataPromises);
  console.log('📦 Months data with products:', monthsData);

  // Group data by category and item
  const itemMap = new Map();
  monthsData.forEach((monthData, monthIndex) => {
    monthData.products.forEach((product) => {
      const key = `${product.categoryName}_${product.itemDescription}`;
      if (!itemMap.has(key)) {
        itemMap.set(key, {
          parentCategory: product.categoryName || "Uncategorized",
          itemDescription: product.itemDescription,
          months: monthsData.map(() => ({
            totalPurchase: 0,
            totalUsed: 0,
            price: 0,
          })),
        });
      }
      const item = itemMap.get(key);
      item.months[monthIndex] = {
        totalPurchase: calculateTotalPurchase(product),
        totalUsed: calculateTotalUsed(product),
        price: product.price,
      };
    });
  });

  const comparisonData = Array.from(itemMap.values());

  // Get all categories
  const allCategories = new Set(
    Array.from(itemMap.keys()).map((key) => key.split("_")[0])
  );

  // Group data by category
  const groupedData = comparisonData.reduce((acc, item) => {
    if (!acc[item.parentCategory]) acc[item.parentCategory] = [];
    acc[item.parentCategory].push(item);
    return acc;
  }, {});

  return {
    selectedMonths: monthsData,
    comparisonData,
    groupedData,
    allCategories,
    totalCategories: Object.keys(groupedData).length,
    totalItems: comparisonData.length,
  };
}

// Get initial data for page load
export async function getInitialComparisonData() {
  try {
    // Get available months
    const monthsData = await getMonths();
    console.log('📅 Initial months data:', monthsData);
    
    const years = getAvailableYears(monthsData);

    // Get default date range
    const { startYear, startMonth, endYear, endMonth } = getDefaultDateRange();

    // Fetch comparison data for default range
    const comparisonResult = await fetchComparisonData(
      startYear,
      startMonth,
      endYear,
      endMonth
    );

    return {
      years,
      defaultRange: {
        startYear,
        startMonth,
        endYear,
        endMonth,
      },
      ...comparisonResult,
    };
  } catch (error) {
    console.error('Error in getInitialComparisonData:', error);
    // Fallback data
    return {
      years: [],
      defaultRange: {
        startYear: "2026",
        startMonth: "01",
        endYear: "2026",
        endMonth: "12",
      },
      selectedMonths: [],
      comparisonData: [],
      groupedData: {},
      allCategories: new Set(),
      totalCategories: 0,
      totalItems: 0,
    };
  }
}

// Check if selection is valid and return error message
export const validateSelection = (startYear, startMonth, endYear, endMonth) => {
  if (!isValidDateRange(startYear, startMonth, endYear, endMonth)) {
    return {
      valid: false,
      message: "Invalid date range! End date must be after or equal to start date.",
    };
  }
  return { valid: true, message: null };
}