import { useQuery } from '@tanstack/react-query';
import { UserApi } from '../api';

interface UseUsersOptions {
  enabled?: boolean;
}

export function useUsers(options: UseUsersOptions = {}) {
  return useQuery({
    queryKey: ['users'],
    queryFn: UserApi.fetchUsers,
    enabled: options.enabled ?? true,
  });
}
