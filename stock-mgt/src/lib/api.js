//src>lib>api.js
import { redirect } from "next/navigation";
import { toast } from "sonner";

async function getAuthToken() {
  if (typeof window === "undefined") {
    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    return cookieStore.get("auth-token")?.value || null;
  } else {
    return (
      document.cookie
        .split("; ")
        .find((row) => row.startsWith("auth-token="))
        ?.split("=")[1] || null
    );
  }
}
async function request(url, options = {}) {
  const token = await getAuthToken();

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (res.status === 401 && url !== "/api/auth/login") {
    if (typeof window !== "undefined") {
      toast.error("Session expired. Please login again.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 1500);
    }
    return new Promise(() => {});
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

export async function getUsers() {
  return request("/api/users");
}

export async function createUser(data) {
  return request("/api/users", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
export async function changePassword(data) {
  return request("/api/auth/change-password", {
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
    method: "DELETE",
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
// delete users
export async function deleteUser(id) {
  return request(`/api/users/${id}`, {
    method: "DELETE",
  });
}

//update user
export async function updateUser(id, updateData) {
  return request(`/api/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(updateData),
  });
}

//search user
export async function searchUsers(searchQuery) {
  return request(`/api/users?search=${encodeURIComponent(searchQuery)}`);
}
