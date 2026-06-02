import api from './index';

export const createSettlement = (data) => api.post('/settlements', data).then((r) => r.data);
export const getSettlements = (groupId) => api.get(`/groups/${groupId}/settlements`).then((r) => r.data);
