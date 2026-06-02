import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSettlements, createSettlement } from '../api/settlements';

export const useSettlements = (groupId) =>
  useQuery({ queryKey: ['settlements', groupId], queryFn: () => getSettlements(groupId), enabled: !!groupId });

export const useCreateSettlement = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createSettlement,
    onSuccess: (_, vars) => {
      qc.invalidateQueries(['settlements', vars.groupId]);
      qc.invalidateQueries(['balances', vars.groupId]);
      qc.invalidateQueries(['dashboard']);
    },
  });
};
