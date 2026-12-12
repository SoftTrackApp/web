import { client } from '@/shared/api/client';
import type { Group } from '../model/types';
import type { User } from '@/entities/user';

export const GroupApi = {
  fetchGroups: async () => {
    try {
      const res = await client.get<Group[]>('/groups');
      return res.data;
    } catch {
      throw new Error('UNKNOWN_ERROR');
    }
  },

  fetchGroupUsers: async (groupId: number) => {
    try {
      const res = await client.get<User[]>(`/groups/${groupId}/users`);
      return res.data;
    } catch {
      throw new Error('UNKNOWN_ERROR');
    }
  },
};
