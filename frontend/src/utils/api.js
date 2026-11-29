import { getCachedSettings } from './contactConfig';

const API_BASE = '/api';

function getAuthToken() {
  return sessionStorage.getItem('admin_token');
}

async function fetchApi(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`API call failed for ${endpoint}:`, err.message);
    return null;
  }
}

async function fetchApiDetailed(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    if (!res.ok) {
      const serverMsg = data?.error || data?.message || (res.status >= 502 ? 'Backend server unreachable (proxy error).' : res.statusText || 'Request failed');
      return { ok: false, status: res.status, error: `HTTP ${res.status}: ${serverMsg}` };
    }
    return { ok: true, status: res.status, data };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: `Network error: Cannot reach backend server (${err.message}).`,
    };
  }
}

export const api = {
  // Products
  getProducts: (params = '') => fetchApi(`/products${params ? '?' + params : ''}`),
  searchProducts: (query) => fetchApi(`/products?search=${encodeURIComponent(query)}`),
  getProductBySlug: (slug) => fetchApi(`/products/slug/${slug}`),
  getProductById: (id) => fetchApi(`/products/${id}`),
  createProduct: (data) => fetchApiDetailed('/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
    body: JSON.stringify(data),
  }),
  updateProduct: (id, data) => fetchApiDetailed(`/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
    body: JSON.stringify(data),
  }),
  deleteProduct: (id) => fetchApi(`/products/${id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
  }),
  applyBulkDiscount: (data) => fetchApi('/products/discount/bulk', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
    body: JSON.stringify(data),
  }),

  // Coupons (admin)
  getCoupons: () => fetchApi('/coupons', {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
  }),
  createCoupon: (data) => fetchApi('/coupons', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
    body: JSON.stringify(data),
  }),
  toggleCoupon: (id) => fetchApi(`/coupons/${id}/toggle`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
  }),
  deleteCoupon: (id) => fetchApi(`/coupons/${id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
  }),

  // Collections
  getCollections: () => fetchApi('/collections'),

  // Cart
  getCart: (sessionId) => fetchApi(`/cart/${sessionId}`),
  addToCart: (sessionId, item) =>
    fetchApi(`/cart/${sessionId}/items`, {
      method: 'POST',
      body: JSON.stringify(item)
    }),
  updateCartItem: (sessionId, itemId, quantity) =>
    fetchApi(`/cart/${sessionId}/items/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity })
    }),
  removeCartItem: (sessionId, itemId) =>
    fetchApi(`/cart/${sessionId}/items/${itemId}`, { method: 'DELETE' }),
  clearCart: (sessionId) => fetchApi(`/cart/${sessionId}`, { method: 'DELETE' }),

  // Addons
  getAddons: () => fetchApi('/addons'),

  // Upload (Cloudinary)
  uploadImage: async (file) => {
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch(`${API_BASE}/upload/image`, {
        method: 'POST',
        body: formData,
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      if (!res.ok) throw new Error(`Upload error: ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn('Image upload failed:', err.message);
      return null;
    }
  },
  uploadImages: async (files) => {
    try {
      const formData = new FormData();
      files.forEach((f) => formData.append('images', f));
      const res = await fetch(`${API_BASE}/upload/images`, {
        method: 'POST',
        body: formData,
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      if (!res.ok) throw new Error(`Upload error: ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn('Image upload failed:', err.message);
      return null;
    }
  },

  // Settings
  getSettings: () => fetchApi('/settings'),
  updateSettings: (data) => fetchApi('/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
    body: JSON.stringify(data),
  }),

  // Reviews
  getReviews: () => fetchApi('/reviews'),
  getAllReviews: () => fetchApi('/reviews/all', {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
  }),
  submitReview: (data) => fetchApi('/reviews', { method: 'POST', body: JSON.stringify(data) }),
  adminCreateReview: (data) => fetchApi('/reviews/admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
    body: JSON.stringify(data),
  }),
  approveReview: (id) => fetchApi(`/reviews/${id}/approve`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
  }),
  rejectReview: (id) => fetchApi(`/reviews/${id}/reject`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
  }),
  deleteReview: (id) => fetchApi(`/reviews/${id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
  }),

  // WhatsApp Numbers
  getWhatsAppNumbers: () => fetchApi('/whatsapp-numbers'),
  createWhatsAppNumber: (data) => fetchApi('/whatsapp-numbers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
    body: JSON.stringify(data),
  }),
  updateWhatsAppNumber: (id, data) => fetchApi(`/whatsapp-numbers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
    body: JSON.stringify(data),
  }),
  deleteWhatsAppNumber: (id) => fetchApi(`/whatsapp-numbers/${id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
  }),

  // Analytics
  trackVisit: (path, visitorId) => {
    fetch(`${API_BASE}/analytics/visit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path, visitorId }),
      keepalive: true,
    }).catch(() => {});
  },
  getAnalytics: (days = 30) => fetchApi(`/analytics/stats?days=${days}`, {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
  }),
};

export function getSessionId() {
  let sid = localStorage.getItem('rugs_session_id');
  if (!sid) {
    sid = 'sess_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
    localStorage.setItem('rugs_session_id', sid);
  }
  return sid;
}

export function formatPrice(price) {
  return '$' + price.toLocaleString('en-US');
}

export function generateWhatsAppLink(product, variant, size) {
  const { whatsappNumber } = getCachedSettings();
  const cleanNum = (whatsappNumber || '').replace(/[^0-9]/g, '');
  const text = encodeURIComponent(
    `Hi! I'm interested in the ${product.name}\n` +
    `Color: ${variant?.color?.name || 'N/A'}\n` +
    `Size: ${size?.label || 'N/A'}\n` +
    `Price: $${size?.price?.toLocaleString('en-US') || product.basePrice.toLocaleString('en-US')}\n` +
    `SKU: ${product.sku}\n\n` +
    `Could you help me with more details?`
  );
  return `https://wa.me/${cleanNum}?text=${text}`;
}
