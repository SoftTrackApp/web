import { client } from '@/shared/api/client';
import type { RecordCreate, RecordsResponse } from '../model/types';

export const RecordApi = {
  fetchRecords: async (receiverId: string) => {
    try {
      const res = await client.get<RecordsResponse>(
        `/records/by-receiver/${receiverId}`,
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
