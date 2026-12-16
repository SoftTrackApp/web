import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { GroupApi } from '@/entities/group/api';
import type { Board, BoardState } from './types';

export const boardQueryKey = ['board'] as const;

const initialBoardState: BoardState = {
  currentBoard: null,
  usersError: null,
};

let boardState: BoardState = initialBoardState;

export function useBoard() {
  return useQuery({
    queryKey: boardQueryKey,
    queryFn: () => boardState,
    initialData: initialBoardState,
    staleTime: Infinity,
  });
}

export function useSetBoard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (board: Board) => {
      boardState = { currentBoard: board, usersError: null };

      try {
        const groupNames = [board.groupName, board.groupName2].filter(
          (name): name is string => Boolean(name),
        );

        const users =
          groupNames.length > 1
            ? await GroupApi.fetchIntersection(groupNames)
            : await GroupApi.fetchGroupUsers(groupNames[0]);

        boardState = { currentBoard: { ...board, users }, usersError: null };
      } catch (err) {
        boardState = {
          currentBoard: board,
          usersError: err instanceof Error ? err.message : 'Произошла ошибка',
        };
      }

      return boardState;
    },
    onSuccess: () => {
      queryClient.setQueryData(boardQueryKey, boardState);
    },
  });
}

export function useSetBehaviorSetId() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (behaviorSetId: number) => {
      boardState = {
        ...boardState,
        currentBoard: boardState.currentBoard && {
          ...boardState.currentBoard,
          behaviorSetId,
        },
      };

      return boardState;
    },
    onSuccess: () => {
      queryClient.setQueryData(boardQueryKey, boardState);
    },
  });
}

export function useClearBoard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      boardState = initialBoardState;
      return boardState;
    },
    onSuccess: () => {
      queryClient.setQueryData(boardQueryKey, boardState);
    },
  });
}
