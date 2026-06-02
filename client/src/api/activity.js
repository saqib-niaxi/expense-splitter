import api from './index';

export const getActivity = (groupId) => api.get(`/groups/${groupId}/activity`).then((r) => r.data);
