import { toast } from "sonner";

async function request(url, options = {}) {
  const headers = {
    "Content-Type": "application/json",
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
    throw new Error(data.error || data.message || JSON.stringify(data));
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

export async function getMonths() {
  return request("/api/stock/months");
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
