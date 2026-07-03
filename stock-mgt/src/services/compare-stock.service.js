
import { getMonths } from "@/lib/api";

export const MONTHS = [
  { id: 1, name: "January" },
  { id: 2, name: "February" },
  { id: 3, name: "March" },
  { id: 4, name: "April" },
  { id: 5, name: "May" },
  { id: 6, name: "June" },
  { id: 7, name: "July" },
  { id: 8, name: "August" },
  { id: 9, name: "September" },
  { id: 10, name: "October" },
  { id: 11, name: "November" },
  { id: 12, name: "December" }
];


 // Generate all months between start and end dates
 
function generateSelectedMonthsRange(startYear, startMonth, endYear, endMonth) {
  const monthsRange = [];
  const start = new Date(parseInt(startYear), parseInt(startMonth) - 1, 1);
  const end = new Date(parseInt(endYear), parseInt(endMonth) - 1, 1);

  let current = new Date(start);

  while (current <= end) {
    const monthId = current.getMonth() + 1;
    const yearStr = String(current.getFullYear());
    const monthObj = MONTHS.find((m) => m.id === monthId);

    monthsRange.push({
      monthNumber: String(monthId).padStart(2, "0"),
      monthName: monthObj ? monthObj.name : "",
      year: yearStr,
    });

    current.setMonth(current.getMonth() + 1);
  }

  return monthsRange;
}

/**
 * Normalize API response to match frontend expectations
 */
function normalizeReportResponse(response, generatedMonths = []) {
  let comparisonData = [];
  let allCategories = new Set();


  if (response?.comparisonData && Array.isArray(response.comparisonData)) {
    comparisonData = response.comparisonData;
    comparisonData.forEach(item => {
      if (item.parentCategory) allCategories.add(item.parentCategory);
    });
  } else if (response?.groupedData) {
    Object.entries(response.groupedData).forEach(([category, items]) => {
      items.forEach(item => {
        comparisonData.push({
          parentCategory: category,
          itemDescription: item.itemDescription,
          months: item.months || []
        });
        allCategories.add(category);
      });
    });
  }

  const finalSelectedMonths = response?.selectedMonths && response.selectedMonths.length > 0
    ? response.selectedMonths 
    : generatedMonths;

  return {
    years: response?.years || [],
    months: response?.months || [],
    totalMonths: response?.totalMonths || 0,
    defaultRange: {
      startYear: response?.defaultRange?.startYear || "",
      startMonth: response?.defaultRange?.startMonth || "01",
      endYear: response?.defaultRange?.endYear || "",
      endMonth: response?.defaultRange?.endMonth || "02"
    },
    selectedMonths: finalSelectedMonths,
    comparisonData: comparisonData, 
    groupedData: response?.groupedData || {},
    allCategories: allCategories,
    totalCategories: allCategories.size || response?.totalCategories || 0,
    totalItems: comparisonData.length || response?.totalItems || 0
  };
}


 //Get default date range
 
function getDefaultDateRange(baseYear) {
  const currentDate = new Date();
  const currentYear = baseYear ? parseInt(baseYear) : currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();
  
  const defaultPrev = new Date(currentYear, currentMonth - 1, 1);
  const defaultPrevYear = defaultPrev.getFullYear();
  const defaultPrevMonth = defaultPrev.getMonth() + 1;

  return {
    startYear: String(defaultPrevYear),
    startMonth: String(defaultPrevMonth).padStart(2, "0"),
    endYear: String(currentYear),
    endMonth: String(currentMonth + 1).padStart(2, "0")
  };
}

/**
 * Get available years
 */
function getAvailableYears(months) {
  const yearSet = new Set();
  const currentYear = String(new Date().getFullYear());
  
  yearSet.add(currentYear);

  if (Array.isArray(months)) {
    months.forEach((m) => {
      if (!m) return;
      let y = typeof m === 'object' ? (m.year || m.value) : m;
      if (y && String(y).toLowerCase() !== "year") {
        yearSet.add(String(y).trim());
      }
    });
  }
  
  return Array.from(yearSet).sort((a, b) => parseInt(a) - parseInt(b));
}

// ============================================
// GET INITIAL COMPARISON DATA

export async function getInitialComparisonData() {
  const currentYear = String(new Date().getFullYear());
  let years = [currentYear];
  let defaultRange = getDefaultDateRange(currentYear);

  try {
    console.log("🔄 Loading initial layout...");
    
    const monthsData = await getMonths().catch(() => []);
    years = getAvailableYears(monthsData);

    const baseYear = years.includes(currentYear) ? currentYear : years[0];
    defaultRange = getDefaultDateRange(baseYear);

    const comparisonResult = await fetchComparisonData(
      defaultRange.startYear,
      defaultRange.startMonth,
      defaultRange.endYear,
      defaultRange.endMonth
    );

    // ✅ FIXED: API က ပေးလိုက်တဲ့ သန့်စင်ပြီးသား normalization object တန်ဖိုးများကို သုံးရန် ပြင်ဆင်ခြင်း
    return {
      years: years,
      defaultRange: defaultRange,
      selectedMonths: comparisonResult?.selectedMonths || [],
      comparisonData: comparisonResult?.comparisonData || [],
      groupedData: comparisonResult?.groupedData || {},
      allCategories: comparisonResult?.allCategories || new Set(),
      totalCategories: comparisonResult?.totalCategories || 0,
      totalItems: comparisonResult?.totalItems || 0
    };

  } catch (error) {
    console.error("⚠️ Background API failed:", error);
    
    const fallbackMonths = generateSelectedMonthsRange(
      defaultRange.startYear,
      defaultRange.startMonth,
      defaultRange.endYear,
      defaultRange.endMonth
    );

    return {
      years: years,
      defaultRange: defaultRange,
      selectedMonths: fallbackMonths,
      comparisonData: [],
      groupedData: {},
      allCategories: new Set(),
      totalCategories: 0,
      totalItems: 0
    };
  }
}

// ============================================
// FETCH COMPARISON DATA
// ============================================
export async function fetchComparisonData(startYear, startMonth, endYear, endMonth) {
  const generatedMonths = generateSelectedMonthsRange(startYear, startMonth, endYear, endMonth);

  try {
    const sY = String(startYear);
    const sM = String(startMonth).padStart(2, "0");
    const eY = String(endYear);
    const eM = String(endMonth).padStart(2, "0");

    console.log("🔄 Calling API:", { startYear: sY, startMonth: sM, endYear: eY, endMonth: eM });
    
    const response = await fetch(`/api/stock/compare-stock?startYear=${sY}&startMonth=${sM}&endYear=${eY}&endMonth=${eM}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to fetch comparison data");
    }

    const data = await response.json();
    return normalizeReportResponse(data, generatedMonths);
    
  } catch (error) {
    console.error("❌ API Fetch Error:", error);
    return normalizeReportResponse(null, generatedMonths);
  }
}

// ============================================
// VALIDATE SELECTION
// ============================================
export function validateSelection(startYear, startMonth, endYear, endMonth) {
  if (!startYear || !startMonth || !endYear || !endMonth) {
    return { isValid: false, message: "Please select all starting and ending dates." };
  }
  const startDate = new Date(parseInt(startYear), parseInt(startMonth) - 1, 1);
  const endDate = new Date(parseInt(endYear), parseInt(endMonth) - 1, 1);
  if (startDate > endDate) {
    return { isValid: false, message: "Invalid date range! End date must be after or equal to start date." };
  }
  return { isValid: true, message: "" };
}