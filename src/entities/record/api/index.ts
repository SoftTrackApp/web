import { client } from '@/shared/api/client';
import type { RecordCreate, RecordsResponse } from '../model/types';

export const RecordApi = {
  fetchRecords: async (receiverId: string) => {
    try {
      const res = await client.get<RecordsResponse>(
        `/records/by-receiver/${receiverId}`,
        { params: { page: 0, size: 1000 } },
      );
      return res.data;
    } catch {
      throw new Error('UNKNOWN_ERROR');
    }
  },

  fetchMyRecords: async (receiverId: string) => {
    try {
      const res = await client.get<RecordsResponse>(
        `/records/by-receiver/${receiverId}/mine`,
        { params: { page: 0, size: 1000 } },
      );
      return res.data;
    } catch {
      throw new Error('UNKNOWN_ERROR');
    }
  },

  createRecord: async (data: RecordCreate) => {
    try {
      await client.post('/records', data);
    } catch {
      throw new Error('UNKNOWN_ERROR');
    }
  },

  deleteRecord: async (id: number) => {
    try {
      await client.delete(`/records/${id}`);
    } catch {
      throw new Error('UNKNOWN_ERROR');
    }
  },
};
