import { client } from '@/shared/api/client';
import type { RecordsResponse } from '@/entities/record';

export const MetricsApi = {
  fetchRecords: async (userIds: string[]) => {
    try {
      const lists = await Promise.all(
        userIds.map((id) =>
          client.get<RecordsResponse>(`/records/by-receiver/${id}`, {
            params: { page: 0, size: 1000 },
          }),
        ),
      );

      return lists.flatMap((res, index) =>
        res.data.content.map((record) => ({
          ...record,
          userId: userIds[index],
        })),
      );
    } catch {
      throw new Error('UNKNOWN_ERROR');
    }
  },
};
