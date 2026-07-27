import { toast } from "sonner";
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function request(url, options = {}) {
  const MINIMUM_LOADING_TIME = 500;
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const fetchPromise = await fetch(url, {
    ...options,
    headers,
  });

  const delayPromise = delay(MINIMUM_LOADING_TIME);
  const [res] = await Promise.all([fetchPromise, delayPromise]);
  if (res.status === 401 && url !== "/api/auth/login") {
    if (typeof window !== "undefined") {
      toast.error("Session expired. Please login again.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 1500);
    }
    return new Promise(() => { });
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const message =
      data.error ||
      data.message ||
      (Object.keys(data).length
        ? JSON.stringify(data)
        : `HTTP Error ${res.status}`);
    const errorInstance = new Error(message);
    errorInstance.status = res.status;
    errorInstance.errors = data.errors || null;
    errorInstance.data = data;
    throw errorInstance;
  }

  return res.json();
}

export async function loginUser(data) {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
export async function changePassword(data) {
  return request("/api/auth/change-password", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function logoutUser() {
  return { success: true };
}

export async function getCategories() {
  const res = await request("/api/categories", {
    method: "GET",
  });
  return res;
}

export async function createCategory(categoryData) {
  try {
    return await request("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(categoryData),
    });
  } catch (error) {
    const customMessage =
      error.data?.error?.message ||
      error.data?.message ||
      error.message ||
      "Failed to update category";

    const updatedError = new Error(customMessage);
    updatedError.status = error.status;
    updatedError.errors = error.errors;
    updatedError.data = error.data;

    throw updatedError;
  }
}

export async function updateCategory(id, categoryData) {
  try {
    return await request(`/api/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(categoryData),
    });
  } catch (error) {
    const customMessage =
      error.data?.error?.message ||
      error.data?.message ||
      error.message ||
      "Failed to update category";

    const updatedError = new Error(customMessage);
    updatedError.status = error.status;
    updatedError.errors = error.errors;
    updatedError.data = error.data;

    throw updatedError;
  }
}

export async function deleteCategory(id) {
  try {
    return await request(`/api/categories/${id}`, {
      method: "DELETE",
    });
  } catch (error) {
    const customMessage =
      error.data?.error?.message ||
      error.data?.message ||
      error.message ||
      "Failed to delete category";

    const updatedError = new Error(customMessage);
    updatedError.status = error.status;
    updatedError.errors = error.errors;
    updatedError.data = error.data;

    throw updatedError;
  }
}

export const mapCategoryFromAPI = (item) => ({
  id: item.id,
  name: item.name,
  parentId: item.parent_id,
  remark: item.remark,
  minQuantity: item.minimum_threshold,
});

export async function getUsers() {
  return request("/api/users");
}

export async function createUser(data) {
  return request("/api/users", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function deleteUser(id) {
  return request(`/api/users/${id}`, {
    method: "DELETE",
  });
}

export async function updateUser(id, updateData) {
  return request(`/api/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(updateData),
  });
}

export async function searchUsers(searchQuery) {
  return request(`/api/users?search=${encodeURIComponent(searchQuery)}`);
}

export async function getMonths(signal) {
  return request("/api/stock/months", { signal });
}

export async function createMonth(data) {
  return request("/api/stock/months", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getProducts(year, month) {
  return request(`/api/stock/products?year=${year}&month=${month}`);
}

/**
 * @param {string|number} monthId
 */
export async function getMonthlyStockProducts(monthId) {
  const result = await request(`/api/stock/months/${monthId}`);

  if (Array.isArray(result)) return result;
  if (result && Array.isArray(result.data)) return result.data;
  if (result && Array.isArray(result.products)) return result.products;

  return [];
}
// stockcheck
export async function getWeeklyStockCheck(monthId) {
  return request(`/api/stockcheck?monthId=${monthId}`);
}

// stockcheck
export async function upsertWeeklyStockCheck(payload) {
  return await request("/api/stockcheck", {
    method: "PUT",
    body: JSON.stringify(payload),
    headers: { "Content-Type": "application/json" },
  });
}

export async function getAllPurchases() {
  return request("/api/purchases");
}

export async function getStockComparisonReport(
  startYear,
  startMonth,
  endYear,
  endMonth,
) {
  const queryParams = new URLSearchParams({
    startYear,
    startMonth,
    endYear,
    endMonth,
  }).toString();

  try {
    return await request(`/api/stock/compare-stock?${queryParams}`, {
      method: "GET",
      headers: { "Cache-Control": "no-cache" },
    });
  } catch (error) {
    if (error.status === 404) {
      console.warn(
        `[Bypass 404] Handled status: ${error.status}. Rendering table wireframe.`,
      );
    } else {
      console.error("Guarded fetch failure:", error.message, error.errors);
    }
    return {
      success: true,
      years: [startYear],
      selectedMonths: [
        { monthName: "Start Month", year: startYear },
        { monthName: "End Month", year: endYear },
      ],
      groupedData: {},
      comparisonData: [],
    };
  }
}
export async function deleteItem(targetId) {
  return await request(`/api/stock/delete`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      categoryId: targetId,
    }),
  });
}

// add products
export async function addProduct(data) {
  return request("/api/products", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// get purchase for edit
export async function getProductEditTarget(msdId, categoryId) {
  const url = `/api/products/edit-target?msdId=${msdId || ""}&categoryId=${categoryId || ""}`;

  const result = await request(url, { method: "GET" });
  return result.product;
}

export async function getReportDateBound() {
  return request("/api/reports", {
    method: "GET",
  });
}

export async function getReportAnalytics(startDate, endDate) {
  return request("/api/reports/chart", {
    method: "POST",
    body: JSON.stringify({ startDate, endDate }),
  });
}

export async function getRecentPurchases() {
  return request("/api/reports/recent-purchases", {
    method: "GET",
  });
}

export async function getMonthlyStockData() {
  const response = await fetch("/api/monthly-stock");
  if (!response.ok) {
    throw new Error("Failed to fetch monthly stock data");
  }
  return await response.json();
}