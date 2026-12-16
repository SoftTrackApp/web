import { client } from '@/shared/api/client';
import type { MetricsDashboard } from '../model/types';

export const MetricsApi = {
  fetchMetrics: async (from: string, to: string) => {
    const res = await client.get<MetricsDashboard>('/metrics', {
      params: { from, to },
    });

    return res.data;
  },
};
