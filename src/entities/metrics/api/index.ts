import { client } from '@/shared/api/client';
import type { RecordsResponse } from '@/entities/record';

export const MetricsApi = {
  fetchRecords: async (userIds: string[]) => {
    const lists = await Promise.allSettled(
      userIds.map((id) =>
        client.get<RecordsResponse>(`/records/by-receiver/${id}`, {
          params: { page: 0, size: 1000 },
        }),
      ),
    );

    return lists.flatMap((res, index) =>
      res.status === 'fulfilled'
        ? res.value.data.content.map((record) => ({
            ...record,
            userId: userIds[index],
          }))
        : [],
    );
  },
};
