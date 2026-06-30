//src>lib>api.js
import { redirect } from "next/navigation";

async function request(url, options) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options, // spread
  });

  if (res.status === 401 && url !== "/api/auth/login") {
    if (typeof window !== "undefined") {
      redirect("/login");
    }
    throw new Error(
      JSON.stringify({ message: "Session expired. Please login again." }),
    );
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(JSON.stringify(data));
  }

  return res.json();
}

export async function loginUser(data) {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function changePassword(
  currentPassword,
  newPassword,
  confirmPassword,
) {
  const response = await fetch("/api/auth/change-password", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.error || "Something went wrong. Please try again.",
    );
  }

  return response.json();
}

export async function logoutUser() {
  return { success: true };
}
export async function getMonths() {
  return request("/api/stock/months");
}
export async function createMonth(data) {
  return request("/api/stock/months", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
export async function deleteMonth(id) {
  return request(`/api/stock/months/${id}`, { method: "DELETE" });
}

export async function getProducts(year, month) {
  return request(`/api/stock/products?year=${year}&month=${month}`);
}

export async function getCategories() {
  return request("/api/stock/categories");
}

/**
 * @param {string|number} monthId
 */
export async function getMonthlyStockProducts(monthId) {
  const result = await request(`/api/stock/monthly/${monthId}`);

  if (Array.isArray(result)) return result;
  if (result && Array.isArray(result.data)) return result.data;
  if (result && Array.isArray(result.products)) return result.products;

  return [];
}

export async function deleteMonthlyStockProductAPI(monthlyStockId) {
  const response = await fetch(`/api/stock/monthly/${monthlyStockId}/delete`, {
    method: "DELETE", // 🎯 ၎င်းသည် route.js က DELETE function နှင့် ကွက်တိ ကိုက်ညီရပါမည်
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to delete product.");
  }

  return data;
}
