import api from './api';

export const createPayment = (data) => api.post('/payment', data);
export const getAllPayments = () => api.get('/payment');
export const getPaymentById = (id) => api.get(`/payment/${id}`);
export const getPaymentByBookingId = (bookingId) => api.get(`/payment/booking/${bookingId}`);
export const updatePayment = (id, data) => api.put(`/payment/${id}`, data);
