import api from './index';

export const getGroups = () => api.get('/groups').then((r) => r.data);
export const createGroup = (data) => api.post('/groups', data).then((r) => r.data);
export const getGroup = (id) => api.get(`/groups/${id}`).then((r) => r.data);
export const addMember = (id, data) => api.post(`/groups/${id}/members`, data).then((r) => r.data);
export const deleteGroup = (id) => api.delete(`/groups/${id}`).then((r) => r.data);
