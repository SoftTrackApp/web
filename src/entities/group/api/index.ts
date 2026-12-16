import { client } from '@/shared/api/client';
import type { Group } from '../model/types';
import type { User } from '@/entities/user';

export const GroupApi = {
  fetchGroups: async () => {
    try {
      const res = await client.get<Group[]>('/groups/academic');
      return res.data;
    } catch {
      throw new Error('UNKNOWN_ERROR');
    }
  },

  fetchOtherGroups: async () => {
    try {
      const res = await client.get<Group[]>('/groups/other');
      return res.data;
    } catch {
      throw new Error('UNKNOWN_ERROR');
    }
  },

  fetchGroupUsers: async (groupName: string) => {
    try {
      const res = await client.get<User[]>('/groups/intersection', {
        params: { group: groupName },
      });
      return res.data;
    } catch {
      throw new Error('UNKNOWN_ERROR');
    }
  },

  fetchIntersection: async (groupNames: string[]) => {
    try {
      const params = new URLSearchParams();

      groupNames.forEach((name) => params.append('group', name));

      const res = await client.get<User[]>('/groups/intersection', { params });
      return res.data;
    } catch {
      throw new Error('UNKNOWN_ERROR');
    }
  },
};
