import classes from './user-details.module.css';
import clsx from 'clsx';
import { useEffect, useRef, useState } from 'react';
import { useDroppable } from '@dnd-kit/react';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  MessageCircle,
  MoreVertical,
  Plus,
} from 'lucide-react';
import { Typography } from '@/shared/ui/typography/typography';
import { Dropdown } from '@/shared/ui/dropdown';
import { CommentsPopup } from './comments-popup';
import type { IRecord } from '@/entities/record';
import type { Board } from '@/entities/board';
import type { User } from '@/entities/user';

const PAGE_SIZE = 10;

export interface BehaviorMark {
  id: number;
  behaviorId: number;
}

interface UserDetailsProps {
  board: Board;
  user: User;
  dragging: boolean;
  hideHeader?: boolean;
  marks: BehaviorMark[];
  behaviorNames: Map<number, string>;
  commentsFor: number | null;
  comments: IRecord[];
  onCommentToggle: (behaviorId: number) => void;
  onCommentClose: () => void;
  onAddComment: (text: string) => Promise<void>;
  onEditComment: (record: IRecord, text: string) => Promise<void>;
  onDeleteComment: (record: IRecord) => void;
  onDeleteBehavior: (mark: BehaviorMark) => void;
}

function pluralBehaviors(count: number) {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return 'поведение';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return 'поведения';
  }

  return 'поведений';
}

export function UserDetails({
  board,
  user,
  dragging,
  hideHeader,
  marks,
  behaviorNames,
  commentsFor,
  comments,
  onCommentToggle,
  onCommentClose,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onDeleteBehavior,
}: UserDetailsProps) {
  const { ref } = useDroppable({ id: 'droppable' });
  const contentRef = useRef<HTMLDivElement>(null);

  const [page, setPage] = useState(0);

  useEffect(() => {
    setPage(0);
  }, [user.id, board.id]);

  const totalPages = Math.max(1, Math.ceil(marks.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages - 1);
  const pageMarks = marks.slice(
    currentPage * PAGE_SIZE,
    currentPage * PAGE_SIZE + PAGE_SIZE,
  );

  return (
    <section className={classes.middleSection}>
      {!hideHeader && (
        <div className={classes.userInfo}>
          <div>
            <Typography variant="h3">
              {user.fName} {user.lName}
            </Typography>

            <Typography className={classes.groupName}>
              {[board.groupName, board.groupName2, board.name]
                .filter(Boolean)
                .join(' • ')}
            </Typography>
          </div>

          <span className={classes.count}>
            {marks.length} {pluralBehaviors(marks.length)}
          </span>
        </div>
      )}

      <div
        className={clsx(classes.content, dragging && classes.dragging)}
        ref={(node) => {
          ref(node);
          contentRef.current = node;
        }}
      >
        {dragging ? (
          <div className={classes.dropZone}>
            <div className={classes.bigIcon}>
              <Plus size={48} />
            </div>

            <Typography variant="h2" className={classes.dropText}>
              Перетащите карточку сюда
            </Typography>
          </div>
        ) : marks.length ? (
          <div className={classes.behaviorsList} role="list">
            {pageMarks.map((mark) => (
              <div
                key={mark.id}
                className={classes.behaviorItem}
                role="listitem"
              >
                <span className={classes.behaviorName}>
                  {behaviorNames.get(mark.behaviorId) ?? 'Поведение'}
                </span>

                <div className={classes.actions}>
                  <button
                    type="button"
                    className={clsx(
                      classes.iconButton,
                      commentsFor === mark.behaviorId &&
                        classes.iconButtonActive,
                    )}
                    onClick={() => onCommentToggle(mark.behaviorId)}
                    aria-label="Комментарии"
                  >
                    <MessageCircle size={16} />
                  </button>

                  <Dropdown
                    trigger={<MoreVertical size={16} />}
                    triggerClassName={classes.iconButton}
                    items={[
                      {
                        label: 'Удалить',
                        onSelect: () => onDeleteBehavior(mark),
                      },
                    ]}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={classes.suggestion}>
            <div className={classes.bigIcon}>
              <ClipboardCheck size={64} />
            </div>

            <Typography variant="h2" className={classes.suggestionText}>
              Добавьте первое поведение
            </Typography>

            <Typography className={classes.suggestionTitle}>
              Нажмите на карточку в правой панели или перетащите её в это поле
            </Typography>
          </div>
        )}

        {commentsFor !== null && (
          <CommentsPopup
            name={behaviorNames.get(commentsFor) ?? 'Поведение'}
            comments={comments}
            anchorRef={contentRef}
            onClose={onCommentClose}
            onAdd={onAddComment}
            onEdit={onEditComment}
            onDelete={onDeleteComment}
          />
        )}
      </div>

      {!dragging && totalPages > 1 && (
        <div className={classes.pagination}>
          <button
            type="button"
            className={classes.pageButton}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={currentPage === 0}
            aria-label="Предыдущая страница"
          >
            <ChevronLeft size={18} />
          </button>

          <span className={classes.pageInfo}>
            {currentPage + 1} / {totalPages}
          </span>

          <button
            type="button"
            className={classes.pageButton}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={currentPage === totalPages - 1}
            aria-label="Следующая страница"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
