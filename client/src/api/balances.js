import api from './index';

export const getGroupBalances = (groupId) => api.get(`/groups/${groupId}/balances`).then((r) => r.data);
export const getDashboard = () => api.get('/dashboard').then((r) => r.data);
