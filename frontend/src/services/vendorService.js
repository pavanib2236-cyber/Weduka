import api from './api';

export const createVendor = (data) => api.post('/vendor', data);
export const getAllVendors = () => api.get('/vendor');
export const getVendorById = (id) => api.get(`/vendor/${id}`);
export const getVendorByUserId = (userId) => api.get(`/vendor/user/${userId}`);
export const searchByCategory = (category) => api.get(`/vendor/search/category?category=${category}`);
export const searchByCity = (city) => api.get(`/vendor/search/city?city=${city}`);
export const searchByCategoryAndCity = (category, city) => api.get(`/vendor/search?category=${category}&city=${city}`);
export const updateVendor = (id, data) => api.put(`/vendor/${id}`, data);
export const deleteVendor = (id) => api.delete(`/vendor/${id}`);
export const addVendorService = (data) => api.post('/vendor/service', data);
export const editVendorService = (id, data) => api.put(`/vendor/service/${id}`, data);
export const getVendorServices = (vendorId) => api.get(`/vendor/${vendorId}/services`);
export const deleteVendorService = (id) => api.delete(`/vendor/service/${id}`);
