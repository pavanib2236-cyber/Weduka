import api from './api';

export const createWedding = (data) => api.post('/weddings', data);
export const getAllWeddings = () => api.get('/weddings');
export const getAllWeddingsAdmin = () => api.get('/weddings/admin');
export const getWeddingById = (id) => api.get(`/weddings/${id}`);
export const updateWedding = (id, data) => api.put(`/weddings/${id}`, data);
export const deleteWedding = (id) => api.delete(`/weddings/${id}`);
