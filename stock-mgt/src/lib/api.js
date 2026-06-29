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
