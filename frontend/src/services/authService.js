import api from './api';

export const register = (payload) => api.post('/auth/register', payload);
export const login = (payload) => api.post('/auth/login', payload);
export const forgotPassword = (payload) => api.post('/auth/forgot-password', payload);
export const changePassword = (payload) => api.post('/users/change-password', payload);

