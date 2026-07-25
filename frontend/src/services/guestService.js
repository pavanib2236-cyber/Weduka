import api from './api';

export const createGuest = (data) => api.post('/guests', data);
export const getAllGuests = () => api.get('/guests');
export const getGuestById = (id) => api.get(`/guests/${id}`);
export const updateGuest = (id, data) => api.put(`/guests/${id}`, data);
export const deleteGuest = (id) => api.delete(`/guests/${id}`);
