import type { User } from '@/entities/user';

export interface Board {
  name: string;
  users: User[];
  behaviorSetId: number;
  groupId: number;
  groupName: string;
}

export interface BoardState {
  currentBoard: Board | null;
  usersError: string | null;
}
