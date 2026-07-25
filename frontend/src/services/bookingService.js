import api from './api';

export const createBooking = (data) => api.post('/booking', data);
export const getAllBookings = () => api.get('/booking');
export const getBookingById = (id) => api.get(`/booking/${id}`);
export const getBookingsByWeddingId = (weddingId) => api.get(`/booking/wedding/${weddingId}`);
export const getBookingsByVendorId = (vendorId) => api.get(`/booking/vendor/${vendorId}`);
export const updateBookingStatus = (id, status) => api.put(`/booking/${id}/status?status=${status}`);
export const deleteBooking = (id) => api.delete(`/booking/${id}`);
