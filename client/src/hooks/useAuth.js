import { useQuery } from '@tanstack/react-query';
import { getMe } from '../api/auth';

export const useAuth = () =>
  useQuery({
    queryKey: ['me'],
    queryFn: getMe,
    retry: false,
    enabled: !!localStorage.getItem('token'),
  });
