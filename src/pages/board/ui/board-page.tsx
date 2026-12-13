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
import { UserDetails, type BehaviorMark } from './user-details';
import { useSession } from '@/features/session';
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

  const session = useSession();

  const boardForSidebar = useMemo(
    () =>
      board
        ? {
            ...board,
            users: board.users.filter((u) => u.id !== session.data?.id),
          }
        : null,
    [board, session.data?.id],
  );

  const selectedUser = useMemo(() => {
    if (!boardForSidebar || !selectedUserId) return null;
    return boardForSidebar.users.find((u) => u.id === selectedUserId) ?? null;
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

  const recordsList = useMemo(
    () => records.data?.content ?? [],
    [records.data],
  );

  const marks = useMemo(() => {
    const unique = new Map<number, IRecord>();

    recordsList.forEach((record) => {
      if ((record.comment ?? '').trim()) return;
      if (!unique.has(record.behaviorId)) {
        unique.set(record.behaviorId, record);
      }
    });

    return [...unique.values()];
  }, [recordsList]);

  const commentsByBehavior = useMemo(() => {
    const grouped = new Map<number, IRecord[]>();

    recordsList.forEach((record) => {
      if (!(record.comment ?? '').trim()) return;

      const items = grouped.get(record.behaviorId) ?? [];
      items.push(record);
      grouped.set(record.behaviorId, items);
    });

    return grouped;
  }, [recordsList]);

  const comments = useMemo(() => {
    if (commentsFor === null) return [];

    return commentsByBehavior.get(commentsFor) ?? [];
  }, [commentsByBehavior, commentsFor]);

  const addBehavior = useCallback(
    (behaviorId: number) => {
      if (!board || !selectedUser) return;
      if (marks.some((mark) => mark.behaviorId === behaviorId)) return;

      createRecord.mutate({ title: board.name, behaviorId });
    },
    [board, selectedUser, marks, createRecord],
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

  const removeBehavior = (mark: BehaviorMark) => {
    recordsList
      .filter((record) => record.behaviorId === mark.behaviorId)
      .forEach((record) => deleteRecord.mutate(record.id));

    if (commentsFor === mark.behaviorId) {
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
          board={boardForSidebar ?? board}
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
            marks={marks}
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

        <BehaviorsSidebar
          board={board}
          onBehaviorClick={addBehavior}
          usedBehaviorIds={marks.map((mark) => mark.behaviorId)}
        />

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
