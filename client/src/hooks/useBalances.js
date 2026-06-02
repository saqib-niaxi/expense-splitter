import { useQuery } from '@tanstack/react-query';
import { getGroupBalances, getDashboard } from '../api/balances';

export const useGroupBalances = (groupId) =>
  useQuery({ queryKey: ['balances', groupId], queryFn: () => getGroupBalances(groupId), enabled: !!groupId });

export const useDashboard = () => useQuery({ queryKey: ['dashboard'], queryFn: getDashboard });
