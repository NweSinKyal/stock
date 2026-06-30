import { redirect } from "next/navigation";

async function request(url, options) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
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

export async function changePassword(data) {
  return request("/api/auth/change-password", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function logoutUser() {
  return { success: true };
}

async function handleResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "An unexpected network error occurred");
  }
  return data;
}

export async function getCategories() {
  const res = await fetch("/api/categories", {
    method: "GET",
    headers: { "Cache-Control": "no-cache" },
  });
  return handleResponse(res);
}

export async function createCategory(categoryData) {
  const res = await fetch("/api/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(categoryData),
  });
  const result = await res.json();
  if (!res.ok) {
    throw new Error(
      result.error?.message || result.message || "Something went wrong",
    );
  }
  return result;
}
export async function updateCategory(id, categoryData) {
  const res = await fetch(`/api/categories/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(categoryData),
  });

  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.error?.message || result.message || "Failed to update category");
  }
  return result;
}
export async function deleteCategory(id) {
  const res = await fetch(`/api/categories/${id}`, {
    method: "DELETE",
  });

  const result = await res.json();
  if (!res.ok) {
    throw new Error(
      result.error?.message || result.message || "Failed to delete category",
    );
  }
  return result;
}
export const mapCategoryFromAPI = (item) => ({
  id: item.id,
  name: item.name,
  parentId: item.parent_id,
  remark: item.remark,
  minQuantity: item.minimum_threshold,
});
