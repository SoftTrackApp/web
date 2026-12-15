import classes from './board-page.module.css';
import { BoardEntity } from '@/entities/board';
import { CreateBoardDialog } from '@/features/board';
import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { DragDropProvider, type DragEndEvent } from '@dnd-kit/react';
import { useBehaviorSets } from '@/entities/behavior-set';
import { ChevronLeft } from 'lucide-react';
import {
  useCreateRecord,
  useDeleteRecord,
  useEditRecord,
  useRecords,
  useUsersMineRecords,
  type IRecord,
} from '@/entities/record';
import { UsersSidebar } from './users-sidebar';
import { EmptyUserState } from './empty-user-state';
import { UserDetails, type BehaviorMark } from './user-details';
import { can, useSession } from '@/features/session';
import { AccessDenied } from '@/shared/ui/access-denied/access-denied';
import { BehaviorsSidebar } from './behaviors-sidebar';
import { ExitBoardDialog } from './exit-board-dialog';
import { useMediaQuery } from '@/shared/lib/use-media-query';

export function BoardPage() {
  const navigate = useNavigate();

  const isMobile = useMediaQuery('(max-width: 720px)');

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

  const records = useRecords({ receiverId, isMine: true });
  const createRecord = useCreateRecord(receiverId);
  const deleteRecord = useDeleteRecord(receiverId);
  const editRecord = useEditRecord(receiverId);

  const userIds = useMemo(
    () => boardForSidebar?.users.map((u) => u.id) ?? [],
    [boardForSidebar],
  );

  const allRecords = useUsersMineRecords(userIds);

  const counts = useMemo(() => {
    const result: Record<string, number> = {};

    userIds.forEach((id) => {
      const list = allRecords[id] ?? [];
      result[id] = list.filter(
        (record) =>
          record.title === board?.name && !(record.comment ?? '').trim(),
      ).length;
    });

    return result;
  }, [allRecords, userIds, board?.name]);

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
    () =>
      (records.data?.content ?? []).filter(
        (record) => record.title === board?.name,
      ),
    [records.data, board?.name],
  );

  const marks = useMemo(
    () =>
      recordsList.filter((record) => !(record.comment ?? '').trim()),
    [recordsList],
  );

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

      createRecord.mutate({
        title: board.name,
        sessionId: board.id,
        behaviorId,
      });
    },
    [board, selectedUser, createRecord],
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
      sessionId: board.id,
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
      sessionId: board.id,
    });
  };

  const removeComment = (record: IRecord) => {
    deleteRecord.mutate(record.id);
  };

  const removeBehavior = (mark: BehaviorMark) => {
    deleteRecord.mutate(mark.id);

    const rest = marks.filter(
      (item) => item.behaviorId === mark.behaviorId && item.id !== mark.id,
    );

    if (!rest.length) {
      commentsByBehavior
        .get(mark.behaviorId)
        ?.forEach((record) => deleteRecord.mutate(record.id));

      if (commentsFor === mark.behaviorId) {
        setCommentsFor(null);
      }
    }
  };

  const toggleComments = (behaviorId: number) => {
    setCommentsFor((current) => (current === behaviorId ? null : behaviorId));
  };

  if (!session.isPending && !can(session.data?.role, 'evaluate')) {
    return (
      <AccessDenied text="Доска оценивания доступна администратору, методисту и аудитору." />
    );
  }

  if (!board) {
    return <CreateBoardDialog onClose={() => navigate('/')} />;
  }

  const details = selectedUser ? (
    <UserDetails
      board={board}
      user={selectedUser}
      dragging={dragging}
      hideHeader={isMobile}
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
  );

  const behaviors = (
    <BehaviorsSidebar board={board} onBehaviorClick={addBehavior} />
  );

  const users = (
    <UsersSidebar
      board={boardForSidebar ?? board}
      selectedUser={selectedUser}
      onUserSelect={(user) => {
        setSelectedUserId(user.id);
        setCommentsFor(null);
      }}
      onExit={() => setExitOpen(true)}
      counts={counts}
    />
  );

  return (
    <DragDropProvider
      onDragStart={() => setDragging(true)}
      onDragEnd={onDragEnd}
    >
      <title>Доска оценивания - SoftTrack</title>

      {isMobile ? (
        selectedUser ? (
          <div className={classes.mobileWrapper}>
            <div className={classes.mobileHeader}>
              <button
                type="button"
                className={classes.back}
                onClick={() => {
                  setSelectedUserId(null);
                  setCommentsFor(null);
                }}
                aria-label="Назад к списку"
              >
                <ChevronLeft size={24} />
              </button>

              <span className={classes.mobileName}>
                {selectedUser.fName} {selectedUser.lName}
              </span>

              <span className={classes.mobileCount}>{marks.length}</span>
            </div>

            {behaviors}
            {details}
          </div>
        ) : (
          <div className={classes.mobileWrapper}>
            <div className={classes.mobileBoard}>
              {[board.groupName, board.groupName2, board.name]
                .filter(Boolean)
                .join(' • ')}
            </div>

            {users}
          </div>
        )
      ) : (
        <div className={classes.wrapper}>
          <div className={classes.usersCol}>{users}</div>
          <div className={classes.detailsCol}>{details}</div>
          <div className={classes.behaviorsCol}>{behaviors}</div>
        </div>
      )}

      {exitOpen && (
        <ExitBoardDialog
          onClose={() => setExitOpen(false)}
          onConfirm={() => {
            clearBoard.mutate();
            navigate('/');
          }}
        />
      )}
    </DragDropProvider>
  );
}
