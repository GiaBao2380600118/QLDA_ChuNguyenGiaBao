const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5055';
const AI_URL = import.meta.env.VITE_AI_URL || 'http://localhost:8000';

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }
  if (!res.ok) {
    throw new Error(data.message || `Lỗi API (${res.status})`);
  }
  return data;
}

export const api = {
  login: (email, password) =>
    request(`${BACKEND_URL}/api/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (payload) =>
    request(`${BACKEND_URL}/api/auth/register`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getCategories: () => request(`${BACKEND_URL}/api/products/categories`),
  getStores: () => request(`${BACKEND_URL}/api/products/stores`),
  getProducts: ({ q = '', categoryId = '', storeId = 1 } = {}) => {
    const params = new URLSearchParams({ storeId });
    if (q) params.set('q', q);
    if (categoryId) params.set('categoryId', categoryId);
    return request(`${BACKEND_URL}/api/products?${params.toString()}`);
  },
  getCart: (userId = 1, promoCode = '') => {
    const params = promoCode ? `?promoCode=${encodeURIComponent(promoCode)}` : '';
    return request(`${BACKEND_URL}/api/cart/${userId}${params}`);
  },
  addToCart: (userId, productId, quantity = 1) =>
    request(`${BACKEND_URL}/api/cart/items`, {
      method: 'POST',
      body: JSON.stringify({ userId, productId, quantity }),
    }),
  updateCartItem: (userId, productId, quantity) =>
    request(`${BACKEND_URL}/api/cart/items`, {
      method: 'PUT',
      body: JSON.stringify({ userId, productId, quantity }),
    }),
  checkDelivery: (district, ward, items = null) =>
    request(`${BACKEND_URL}/api/orders/check-delivery`, {
      method: 'POST',
      body: JSON.stringify({ district, ward, items }),
    }),
  createOrder: (payload) =>
    request(`${BACKEND_URL}/api/orders`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getUserOrders: (userId = 1) => request(`${BACKEND_URL}/api/orders/user/${userId}`),
  getAllOrders: () => request(`${BACKEND_URL}/api/orders/admin/all`),
  getShipperOrders: (shipperId) => request(`${BACKEND_URL}/api/orders/shipper/${shipperId}`),
  createProduct: (payload) =>
    request(`${BACKEND_URL}/api/products`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateProduct: (productId, payload) =>
    request(`${BACKEND_URL}/api/products/${productId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteProduct: (productId) =>
    request(`${BACKEND_URL}/api/products/${productId}`, {
      method: 'DELETE',
    }),
  updateProductInventory: (productId, payload) =>
    request(`${BACKEND_URL}/api/products/${productId}/inventory`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  uploadProductImage: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${BACKEND_URL}/api/products/upload-image`, {
      method: 'POST',
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Tải ảnh thất bại');
    return data;
  },
  uploadProductImageFromUrl: (url) =>
    request(`${BACKEND_URL}/api/products/upload-from-url`, {
      method: 'POST',
      body: JSON.stringify({ url }),
    }),
  updateOrderStatus: (orderId, status, shipperId = null, note = null) =>
    request(`${BACKEND_URL}/api/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, shipperId, note }),
    }),
  sendChat: (message, sessionId, userId = 1, storeId = 1) =>
    request(`${AI_URL}/api/chat`, {
      method: 'POST',
      body: JSON.stringify({ message, sessionId, userId, storeId }),
    }),
};

export const formatVnd = (value) =>
  `${Math.round(Number(value || 0)).toLocaleString('vi-VN')}đ`;

export const resolveImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
  if (url.startsWith('/uploads/') || url.startsWith('/api/')) return `${BACKEND_URL}${url}`;
  return url;
};
