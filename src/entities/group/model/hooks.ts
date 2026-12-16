import { useQuery } from '@tanstack/react-query';
import { GroupApi } from '../api';

export function useGroups() {
  return useQuery({
    queryKey: ['groups'],
    queryFn: GroupApi.fetchGroups,
  });
}

export function useOtherGroups() {
  return useQuery({
    queryKey: ['other-groups'],
    queryFn: GroupApi.fetchOtherGroups,
  });
}
