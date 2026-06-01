import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  timeout: 15000,
});

api.interceptors.response.use(
  (res) => res.data?.data ?? res.data,
  (err) => Promise.reject(new Error(err.response?.data?.error || 'Something went wrong'))
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
  updateProfile: (data) => api.patch('/auth/profile', data),
  changePassword: (data) => api.patch('/auth/password', data),
};

export const auctionsAPI = {
  getAll: (params) => api.get('/auctions', { params }),
  getOne: (id) => api.get(`/auctions/${id}`),
  create: (data) => api.post('/auctions', data),
  update: (id, data) => api.patch(`/auctions/${id}`, data),
  remove: (id) => api.delete(`/auctions/${id}`),
  getMy: () => api.get('/auctions/my'),
  toggleWatch: (id) => api.patch(`/auctions/${id}/watch`),
  buyNow: (id) => api.post(`/auctions/${id}/buynow`),
};

export const bidsAPI = {
  place: (auctionId, amount) => api.post(`/bids/${auctionId}`, { amount }),
  getHistory: (auctionId) => api.get(`/bids/${auctionId}/history`),
};

export const usersAPI = {
  getProfile: () => api.get('/users/profile'),
  getSellerDashboard: () => api.get('/users/dashboard/seller'),
  getWatchlist: () => api.get('/users/watchlist'),
  getActiveBids: () => api.get('/users/bids'),
  getNotifications: () => api.get('/users/notifications'),
  markNotificationsRead: () => api.patch('/users/notifications/read'),
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserStatus: (id, status) => api.patch(`/admin/users/${id}/status`, { status }),
  getPendingAuctions: () => api.get('/admin/auctions/pending'),
  approveAuction: (id) => api.patch(`/admin/auctions/${id}/approve`),
  rejectAuction: (id, reason) => api.patch(`/admin/auctions/${id}/reject`, { reason }),
  getAllAuctions: (params) => api.get('/admin/auctions', { params }),
  removeAuction: (id) => api.delete(`/admin/auctions/${id}`),
  getReports: () => api.get('/admin/reports'),
  resolveReport: (id, status) => api.patch(`/admin/reports/${id}`, { status }),
  getRevenueAnalytics: () => api.get('/admin/analytics/revenue'),
  getBids: (params) => api.get('/admin/bids', { params }),
  updateBid: (id, amount) => api.patch(`/admin/bids/${id}`, { amount }),
  deleteBid: (id) => api.delete(`/admin/bids/${id}`),
  resetDemoData: () => api.post('/admin/reset-demo'),
};

export default api;
