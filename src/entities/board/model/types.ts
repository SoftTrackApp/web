import type { User } from '@/entities/user';

export interface Board {
  id: string;
  name: string;
  users: User[];
  behaviorSetId: number;
  groupName?: string;
  groupName2?: string;
}

export interface BoardState {
  currentBoard: Board | null;
  usersError: string | null;
}
