import { client } from '@/shared/api/client';
import type { User } from '../model/types';

export const UserApi = {
  fetchUsers: async () => {
    try {
      const res = await client.get<User[]>('/users/all');
      const unique = new Map<string, User>();

      res.data.forEach((user) => unique.set(user.id, user));

      return [...unique.values()];
    } catch {
      throw new Error('UNKNOWN_ERROR');
    }
  },
};
