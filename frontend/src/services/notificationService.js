import api from './api';

export const createNotification = (data) => api.post('/notification', data);
export const getNotificationsByUserId = (userId) => api.get(`/notification/user/${userId}`);
export const getUnreadNotifications = (userId) => api.get(`/notification/user/${userId}/unread`);
export const markAsRead = (id) => api.put(`/notification/${id}/read`);
export const deleteNotification = (id) => api.delete(`/notification/${id}`);
