import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getGroups, createGroup, getGroup, addMember, deleteGroup } from '../api/groups';

export const useGroups = () => useQuery({ queryKey: ['groups'], queryFn: getGroups });

export const useGroup = (id) => useQuery({ queryKey: ['group', id], queryFn: () => getGroup(id), enabled: !!id });

export const useCreateGroup = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createGroup, onSuccess: () => qc.invalidateQueries(['groups']) });
};

export const useAddMember = (groupId) => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data) => addMember(groupId, data), onSuccess: () => qc.invalidateQueries(['group', groupId]) });
};

export const useDeleteGroup = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: deleteGroup, onSuccess: () => qc.invalidateQueries(['groups']) });
};
