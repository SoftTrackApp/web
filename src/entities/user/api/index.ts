import { client } from '@/shared/api/client';
import type { User } from '../model/types';

interface GroupResponse {
  id: number;
  name: string;
}

export const UserApi = {
  fetchUsers: async () => {
    try {
      const groups = await client.get<GroupResponse[]>('/groups');

      const lists = await Promise.all(
        groups.data.map((group) =>
          client.get<User[]>(`/groups/${group.id}/users`),
        ),
      );

      const users = new Map<string, User>();

      lists.forEach((list) => {
        list.data.forEach((user) => users.set(user.id, user));
      });

      return [...users.values()];
    } catch {
      throw new Error('UNKNOWN_ERROR');
    }
  },
};
