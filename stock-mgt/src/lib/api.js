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
    body: JSON.stringify(data),
  });
}

export async function logoutUser() {
  return { success: true };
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

export async function getYears(reqHeaders, baseUrl = "") {
  const targetUrl = baseUrl ? `${baseUrl}/api/stock/years` : "/api/stock/years";

  const response = await fetch(targetUrl, {
    method: "GET",
    cache: "no-store",
    headers: reqHeaders,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Failed");
  }

  return result;
}

export async function getMonths(year, reqHeaders, baseUrl = "") {
  const targetUrl = baseUrl
    ? `${baseUrl}/api/stock/months?year=${year}`
    : `/api/stock/months?year=${year}`;

  const response = await fetch(targetUrl, {
    method: "GET",
    cache: "no-store",
    headers: reqHeaders,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Failed to fetch months");
  }

  return result;
}

export async function getStockTable(monthId, reqHeaders, baseUrl = "") {
  const response = await fetch(
    `${baseUrl}/api/stock/table?monthId=${monthId}`,
    {
      method: "GET",
      cache: "no-store",
      headers: reqHeaders,
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Failed to fetch stock table grid records");
  }

  return result;
}

export async function deleteItem(monthId, targetId) {
  const response = await fetch(`/api/stock/delete`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      monthId: monthId,
      categoryId: targetId,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Failed");
  }

  return result;
}
