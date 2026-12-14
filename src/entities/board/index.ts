import { useBoard, useClearBoard, useSetBehaviorSetId, useSetBoard } from './model/hooks';

export const BoardEntity = {
  useBoard,
  useSetBoard,
  useSetBehaviorSetId,
  useClearBoard,
};

export type { Board } from './model/types';
