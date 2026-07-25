import api from './api';

export const createChecklist = (data) => api.post('/checklists', data);
export const getAllChecklists = () => api.get('/checklists');
export const getChecklistById = (id) => api.get(`/checklists/${id}`);
export const updateChecklist = (id, data) => api.put(`/checklists/${id}`, data);
export const deleteChecklist = (id) => api.delete(`/checklists/${id}`);
