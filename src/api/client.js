import axios from 'axios';

const client = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every request
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401, clear session and redirect to login
client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default client;

// ── Auth ─────────────────────────────────────
export const authApi = {
  login: (login, password) =>
    client.post('/auth/login', { login, password }).then((r) => r.data),
  register: (data) =>
    client.post('/auth/register', data).then((r) => r.data),
};

// ── Orders ────────────────────────────────────
export const ordersApi = {
  getByUser: (userId, page = 0, size = 20) =>
    client.get(`/orders/user/${userId}`, { params: { page, size } }).then((r) => r.data),
  getById: (id) => client.get(`/orders/${id}`).then((r) => r.data),
  create: (data) => client.post('/orders', data).then((r) => r.data),
  update: (id, data) => client.put(`/orders/${id}`, data).then((r) => r.data),
  delete: (id) => client.delete(`/orders/${id}`),
};

// ── Payments ─────────────────────────────────
export const paymentsApi = {
  create: (data) => client.post('/payments', data).then((r) => r.data),
  getByUser: (userId, page = 0, size = 20) =>
    client.get(`/payments/user/${userId}`, { params: { page, size } }).then((r) => r.data),
  getByOrder: (orderId, page = 0, size = 20) =>
    client.get(`/payments/order/${orderId}`, { params: { page, size } }).then((r) => r.data),
};
