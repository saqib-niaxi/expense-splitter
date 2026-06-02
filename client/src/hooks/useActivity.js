import { useQuery } from '@tanstack/react-query';
import { getActivity } from '../api/activity';

export const useActivity = (groupId) =>
  useQuery({
    queryKey: ['activity', groupId],
    queryFn: () => getActivity(groupId),
    enabled: !!groupId,
  });
