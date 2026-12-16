import { useQuery } from '@tanstack/react-query';
import { MetricsApi } from '../api';

export function useMetrics(from: string, to: string, enabled: boolean) {
  return useQuery({
    queryKey: ['metrics', from, to],
    queryFn: () => MetricsApi.fetchMetrics(from, to),
    enabled,
  });
}
