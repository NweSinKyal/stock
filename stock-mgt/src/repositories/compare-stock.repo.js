import { getMonths, getProducts } from "@/lib/api";
import {
  mapProductFromAPI,
  getAvailableYears,
  getDefaultDateRange,
  getMonthsInRange,
  isValidDateRange,
  calculateTotalPurchase,
  calculateTotalUsed,
  MONTHS,
} from "@/services/compare-stock.service";

class CompareStockRepository {
  async fetchAvailableMonths() {
    try {
      const data = await getMonths();
      return data || [];
    } catch (error) {
      console.error("Error fetching months:", error);
      throw new Error(error?.message || "Failed to fetch available months");
    }
  }

  async fetchProductsByMonth(year, month) {
    try {
      // Ensure passing raw numbers if API expects integers, fallback cleanly
      const parsedYear = parseInt(year, 10);
      const parsedMonth = parseInt(month, 10);

      const data = await getProducts(
        isNaN(parsedYear) ? year : parsedYear,
        isNaN(parsedMonth) ? month : parsedMonth,
      );
      return data || [];
    } catch (error) {
      console.error(`Error fetching products for ${year}-${month}:`, error);
      throw new Error(
        error?.message || `Failed to fetch products for ${year}-${month}`,
      );
    }
  }

  async fetchProductsForMonths(months) {
    if (!Array.isArray(months)) return [];
    try {
      const promises = months.map(async (month) => {
        const products = await this.fetchProductsByMonth(
          parseInt(month.year, 10),
          parseInt(month.monthId, 10),
        );
        return {
          year: month.year,
          monthId: month.monthId,
          monthName: month.monthName,
          products: products || [],
        };
      });

      return await Promise.all(promises);
    } catch (error) {
      console.error("Error fetching products for months:", error);
      throw new Error(
        error?.message || "Failed to fetch products for selected months",
      );
    }
  }

  getAvailableYears(months) {
    return getAvailableYears(months);
  }

  mapProductFromAPI(item) {
    return mapProductFromAPI(item);
  }

  mapProductsFromAPI(products) {
    if (!Array.isArray(products)) return [];
    return products.map((item) => this.mapProductFromAPI(item));
  }

  transformMonthData(products, monthInfo) {
    return {
      year: monthInfo.year,
      monthId: monthInfo.monthId,
      monthName: monthInfo.monthName,
      products: this.mapProductsFromAPI(products),
    };
  }

  async getTransformedMonthData(year, month, monthName) {
    const products = await this.fetchProductsByMonth(year, month);
    return this.transformMonthData(products, {
      year,
      monthId: month,
      monthName,
    });
  }

  async getTransformedMonthsData(months) {
    if (!Array.isArray(months)) return [];
    try {
      const promises = months.map(async (month) => {
        return await this.getTransformedMonthData(
          parseInt(month.year, 10),
          parseInt(month.monthId, 10),
          month.monthName,
        );
      });

      return await Promise.all(promises);
    } catch (error) {
      console.error("Error getting transformed months data:", error);
      throw new Error(error?.message || "Failed to transform months data");
    }
  }

  async getInitialData() {
    try {
      const months = await this.fetchAvailableMonths();
      const years = this.getAvailableYears(months);

      return {
        months: months || [],
        years: years || [],
        totalMonths: months ? months.length : 0,
      };
    } catch (error) {
      console.error("Error getting initial data:", error);
      throw new Error(error?.message || "Failed to load initial data");
    }
  }

  getDefaultDateRange() {
    return getDefaultDateRange();
  }

  getMonthsInRange(startYear, startMonth, endYear, endMonth) {
    return getMonthsInRange(startYear, startMonth, endYear, endMonth);
  }

  isValidDateRange(year1, month1, year2, month2) {
    return isValidDateRange(year1, month1, year2, month2);
  }

  calculateTotalPurchase(product) {
    return calculateTotalPurchase(product);
  }

  calculateTotalUsed(product) {
    return calculateTotalUsed(product);
  }

  getMonths() {
    return MONTHS;
  }
}

// Single Instance Export
export const compareStockRepo = new CompareStockRepository();

// Named Export Proxy Wrappers
export const fetchAvailableMonths = async () => {
  return compareStockRepo.fetchAvailableMonths();
};

export const fetchProductsByMonth = async (year, month) => {
  return compareStockRepo.fetchProductsByMonth(year, month);
};

export const fetchProductsForMonths = async (months) => {
  return compareStockRepo.fetchProductsForMonths(months);
};

export const getAvailableYearsFromRepo = (months) => {
  return compareStockRepo.getAvailableYears(months);
};

export const mapProductFromAPIRepo = (item) => {
  return compareStockRepo.mapProductFromAPI(item);
};

export const mapProductsFromAPIRepo = (products) => {
  return compareStockRepo.mapProductsFromAPI(products);
};

export const transformMonthDataExport = (products, monthInfo) => {
  return compareStockRepo.transformMonthData(products, monthInfo);
};

export const getTransformedMonthDataExport = async (year, month, monthName) => {
  return compareStockRepo.getTransformedMonthData(year, month, monthName);
};

export const getTransformedMonthsDataExport = async (months) => {
  return compareStockRepo.getTransformedMonthsData(months);
};

export const getInitialDataFromRepo = async () => {
  return compareStockRepo.getInitialData();
};

export const getDefaultDateRangeFromRepo = () => {
  return compareStockRepo.getDefaultDateRange();
};

export const getMonthsInRangeFromRepo = (
  startYear,
  startMonth,
  endYear,
  endMonth,
) => {
  return compareStockRepo.getMonthsInRange(
    startYear,
    startMonth,
    endYear,
    endMonth,
  );
};

export const isValidDateRangeFromRepo = (year1, month1, year2, month2) => {
  return compareStockRepo.isValidDateRange(year1, month1, year2, month2);
};

export const calculateTotalPurchaseFromRepo = (product) => {
  return compareStockRepo.calculateTotalPurchase(product);
};

export const calculateTotalUsedFromRepo = (product) => {
  return compareStockRepo.calculateTotalUsed(product);
};

export const getMonthsFromRepo = () => {
  return compareStockRepo.getMonths();
};

export default compareStockRepo;
