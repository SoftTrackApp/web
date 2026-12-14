import { useQuery } from '@tanstack/react-query';
import type { User } from '@/entities/user';
import { MetricsApi } from '../api';

export function useMetricsRecords(users?: User[]) {
  const ids = users?.map((user) => user.id) ?? [];

  return useQuery({
    queryKey: ['metricsRecords', ids],
    queryFn: () => MetricsApi.fetchRecords(ids),
    enabled: ids.length > 0,
  });
}
