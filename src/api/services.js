import api from './client';

export const authApi = {
  login: (body) => api.post('/auth/login', body),
  register: (body) => api.post('/auth/register', body),
  me: () => api.get('/auth/me'),
  updateProfile: (body) => api.put('/auth/profile', body),
  changePassword: (body) => api.put('/auth/password', body),
  forgotPassword: (body) => api.post('/auth/forgot-password', body),
  resetPassword: (body) => api.post('/auth/reset-password', body),
};

export const lookupApi = {
  publicDepartments: () => api.get('/public/departments'),
  departments: () => api.get('/departments'),
  categories: () => api.get('/categories'),
  venues: (params) => api.get('/venues', { params }),
};

export const masterApi = (resource) => ({
  list: () => api.get(`/${resource}`),
  create: (body) => api.post(`/${resource}`, body),
  update: (id, body) => api.put(`/${resource}/${id}`, body),
  remove: (id) => api.delete(`/${resource}/${id}`),
});

export const eventApi = {
  list: (params) => api.get('/events', { params }),
  get: (id) => api.get(`/events/${id}`),
  create: (body) => api.post('/events', body),
  update: (id, body) => api.put(`/events/${id}`, body),
  publish: (id, body) => api.patch(`/events/${id}/publish`, body),
  cancel: (id, body) => api.patch(`/events/${id}/cancel`, body),
  remove: (id) => api.delete(`/events/${id}`),
  register: (id) => api.post(`/events/${id}/register`),
  cancelRegistration: (id) => api.delete(`/events/${id}/register`),
  attendees: (id, params) => api.get(`/events/${id}/attendees`, { params }),
  exportAttendees: (id) => api.get(`/events/${id}/attendees/export`, { responseType: 'blob' }),
  checkIn: (id, body) => api.post(`/events/${id}/check-in`, body),
  feedback: (id) => api.get(`/events/${id}/feedback`),
  submitFeedback: (id, body) => api.post(`/events/${id}/feedback`, body),
};

export const registrationApi = {
  mine: (params) => api.get('/registrations/me', { params }),
};

export const notificationApi = {
  list: (params) => api.get('/notifications', { params }),
  unreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  remove: (id) => api.delete(`/notifications/${id}`),
};

export const adminApi = {
  emailLogs: (params) => api.get('/admin/email-logs', { params }),
  emailLog: (id) => api.get(`/admin/email-logs/${id}`),
  retryEmail: (id) => api.post(`/admin/email-logs/${id}/retry`),
  retryAllFailed: () => api.post('/admin/email-logs/retry-failed'),
  announcements: (params) => api.get('/announcements', { params }),
  createAnnouncement: (body) => api.post('/announcements', body),
  users: (params) => api.get('/users', { params }),
  createUser: (body) => api.post('/users', body),
  updateUser: (id, body) => api.patch(`/users/${id}`, body),
};

export const dashboardApi = { get: () => api.get('/dashboard') };

export const uploadImage = (file) => {
  const fd = new FormData();
  fd.append('image', file);
  return api.post('/uploads/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
};
