import type {
  AdminProductCreateInput,
  AdminProductCreateResult,
  AdminOrder,
  CatalogSeries,
  OrderCreateInput,
  OrderStatusCounts,
  OrderSuccess,
} from "./types";

type ApiError = {
  error?: string;
  detail?: string | { msg?: string }[];
};

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const payload = (data ?? {}) as ApiError;
    let message = payload.error;
    if (!message && typeof payload.detail === "string")
      message = payload.detail;
    if (!message && Array.isArray(payload.detail)) {
      message = payload.detail
        .map((item) => (typeof item === "string" ? item : item.msg))
        .filter(Boolean)
        .join("; ");
    }
    throw new Error(message || `Ошибка запроса (${response.status})`);
  }

  return data as T;
}

export function fetchCatalog(): Promise<{ series: CatalogSeries[] }> {
  return request("/api/catalog");
}

export function createOrder(payload: OrderCreateInput): Promise<OrderSuccess> {
  return request("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function adminLogin(
  login: string,
  password: string,
): Promise<{ token: string }> {
  return request("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ login, password }),
  });
}

export function uploadAdminImage(
  token: string,
  file: File,
): Promise<{ image_url: string }> {
  const formData = new FormData();
  formData.append("file", file);
  return request("/api/admin/upload-image", {
    method: "POST",
    headers: { "X-Admin-Token": token },
    body: formData,
  });
}

export function createAdminProduct(
  token: string,
  payload: AdminProductCreateInput,
): Promise<AdminProductCreateResult> {
  return request("/api/admin/products", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Admin-Token": token,
    },
    body: JSON.stringify(payload),
  });
}

export function fetchAdminOrders(
  token: string,
  status?: string,
): Promise<{ orders: AdminOrder[]; counts: OrderStatusCounts }> {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return request(`/api/admin/orders${query}`, {
    headers: { "X-Admin-Token": token },
  });
}

export function updateAdminOrderStatus(
  token: string,
  orderId: string,
  status: AdminOrder["status"],
): Promise<{ order: AdminOrder }> {
  return request(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "X-Admin-Token": token,
    },
    body: JSON.stringify({ status }),
  });
}
