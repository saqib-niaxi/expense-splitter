import api from './index';

export const getExpenses = (groupId) => api.get(`/groups/${groupId}/expenses`).then((r) => r.data);
export const getCategoryBreakdown = (groupId) => api.get(`/groups/${groupId}/expenses/breakdown`).then((r) => r.data);
export const createExpense = (groupId, data) => api.post(`/groups/${groupId}/expenses`, data).then((r) => r.data);
export const updateExpense = (groupId, expenseId, data) => api.put(`/groups/${groupId}/expenses/${expenseId}`, data).then((r) => r.data);
export const deleteExpense = (groupId, expenseId) => api.delete(`/groups/${groupId}/expenses/${expenseId}`).then((r) => r.data);
