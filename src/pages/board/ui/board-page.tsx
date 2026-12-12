import classes from './board-page.module.css';
import { BoardEntity } from '@/entities/board';
import { CreateBoardDialog } from '@/features/board';
import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { DragDropProvider, type DragEndEvent } from '@dnd-kit/react';
import { useBehaviorSets } from '@/entities/behavior-set';
import {
  useCreateRecord,
  useDeleteRecord,
  useEditRecord,
  useRecords,
  type IRecord,
} from '@/entities/record';
import { UsersSidebar } from './users-sidebar';
import { EmptyUserState } from './empty-user-state';
import { UserDetails } from './user-details';
import { BehaviorsSidebar } from './behaviors-sidebar';
import { ExitBoardDialog } from './exit-board-dialog';

export function BoardPage() {
  const navigate = useNavigate();

  const { data } = BoardEntity.useBoard();
  const clearBoard = BoardEntity.useClearBoard();

  const behaviorSets = useBehaviorSets();

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [commentsFor, setCommentsFor] = useState<number | null>(null);
  const [exitOpen, setExitOpen] = useState(false);

  const board = data?.currentBoard ?? null;

  const selectedUser = useMemo(() => {
    if (!board || !selectedUserId) return null;
    return board.users.find((u) => u.id === selectedUserId) ?? null;
  }, [board, selectedUserId]);

  const receiverId = selectedUser?.id ?? '';

  const records = useRecords({ receiverId });
  const createRecord = useCreateRecord(receiverId);
  const deleteRecord = useDeleteRecord(receiverId);
  const editRecord = useEditRecord(receiverId);

  const behaviorNames = useMemo(() => {
    const names = new Map<number, string>();

    behaviorSets.data?.forEach((set) => {
      set.behaviors.forEach((behavior) => {
        if (behavior) names.set(behavior.id, behavior.name);
      });
    });

    return names;
  }, [behaviorSets.data]);

  const behaviors = useMemo(() => {
    const grouped = new Map<number, IRecord[]>();

    records.data?.content.forEach((record) => {
      const items = grouped.get(record.behaviorId) ?? [];
      items.push(record);
      grouped.set(record.behaviorId, items);
    });

    return Array.from(grouped, ([behaviorId, items]) => ({
      behaviorId,
      records: items,
    }));
  }, [records.data]);

  const comments = useMemo(() => {
    if (commentsFor === null) return [];

    return (
      behaviors
        .find((item) => item.behaviorId === commentsFor)
        ?.records.filter((record) => record.comment.trim()) ?? []
    );
  }, [behaviors, commentsFor]);

  const addBehavior = useCallback(
    (behaviorId: number) => {
      if (!board || !selectedUser) return;
      if (behaviors.some((item) => item.behaviorId === behaviorId)) return;

      createRecord.mutate({ title: board.name, behaviorId });
    },
    [board, selectedUser, behaviors, createRecord],
  );

  const onDragEnd = (e: DragEndEvent) => {
    setDragging(false);

    if (e.canceled) return;
    if (e.operation.target?.id !== 'droppable') return;

    const behaviorId = Number(
      e.operation.source?.id.toString().replace('behavior-', ''),
    );

    addBehavior(behaviorId);
  };

  const addComment = async (text: string) => {
    if (!board || !selectedUser || commentsFor === null) return;

    await createRecord.mutateAsync({
      title: board.name,
      behaviorId: commentsFor,
      comment: text,
    });
  };

  const editComment = async (record: IRecord, text: string) => {
    if (!board) return;

    await editRecord.mutateAsync({
      record,
      comment: text,
      title: board.name,
    });
  };

  const removeComment = (record: IRecord) => {
    deleteRecord.mutate(record.id);
  };

  const removeBehavior = (behaviorId: number) => {
    const item = behaviors.find((group) => group.behaviorId === behaviorId);

    item?.records.forEach((record) => deleteRecord.mutate(record.id));

    if (commentsFor === behaviorId) {
      setCommentsFor(null);
    }
  };

  const toggleComments = (behaviorId: number) => {
    setCommentsFor((current) => (current === behaviorId ? null : behaviorId));
  };

  if (!board) {
    return <CreateBoardDialog onClose={() => navigate('/')} />;
  }

  return (
    <DragDropProvider
      onDragStart={() => setDragging(true)}
      onDragEnd={onDragEnd}
    >
      <div className={classes.wrapper}>
        <title>Доска оценивания - SoftTrack</title>

        <UsersSidebar
          board={board}
          selectedUser={selectedUser}
          onUserSelect={(user) => {
            setSelectedUserId(user.id);
            setCommentsFor(null);
          }}
          onExit={() => setExitOpen(true)}
        />

        {selectedUser ? (
          <UserDetails
            board={board}
            user={selectedUser}
            dragging={dragging}
            behaviors={behaviors}
            behaviorNames={behaviorNames}
            commentsFor={commentsFor}
            comments={comments}
            onCommentToggle={toggleComments}
            onCommentClose={() => setCommentsFor(null)}
            onAddComment={addComment}
            onEditComment={editComment}
            onDeleteComment={removeComment}
            onDeleteBehavior={removeBehavior}
          />
        ) : (
          <EmptyUserState />
        )}

        <BehaviorsSidebar board={board} onBehaviorClick={addBehavior} />

        {exitOpen && (
          <ExitBoardDialog
            onClose={() => setExitOpen(false)}
            onConfirm={() => {
              clearBoard.mutate();
              navigate('/');
            }}
          />
        )}
      </div>
    </DragDropProvider>
  );
}
