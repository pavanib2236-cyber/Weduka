import api from './api';

export const submitReview = (data) => api.post('/review', data);
export const getVendorReviews = (vendorId) => api.get(`/review/vendor/${vendorId}`);
