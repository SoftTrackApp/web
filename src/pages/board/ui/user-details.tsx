import classes from './user-details.module.css';
import clsx from 'clsx';
import { useDroppable } from '@dnd-kit/react';
import { ClipboardCheck, MessageCircle, MoreVertical, Plus } from 'lucide-react';
import { Typography } from '@/shared/ui/typography/typography';
import { Dropdown } from '@/shared/ui/dropdown';
import { CommentsPopup } from './comments-popup';
import type { IRecord } from '@/entities/record';
import type { Board } from '@/entities/board';
import type { User } from '@/entities/user';

export interface BehaviorGroup {
  behaviorId: number;
  records: IRecord[];
}

interface UserDetailsProps {
  board: Board;
  user: User;
  dragging: boolean;
  behaviors: BehaviorGroup[];
  behaviorNames: Map<number, string>;
  commentsFor: number | null;
  comments: IRecord[];
  onCommentToggle: (behaviorId: number) => void;
  onCommentClose: () => void;
  onAddComment: (text: string) => Promise<void>;
  onEditComment: (record: IRecord, text: string) => Promise<void>;
  onDeleteComment: (record: IRecord) => void;
  onDeleteBehavior: (behaviorId: number) => void;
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
  behaviors,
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

  return (
    <section className={classes.middleSection}>
      <div className={classes.userInfo}>
        <div>
          <Typography variant="h3">
            {user.fName} {user.lName}
          </Typography>

          <Typography className={classes.groupName}>
            {board.groupName} &bull; {board.name}
          </Typography>
        </div>

        <span className={classes.count}>
          {behaviors.length} {pluralBehaviors(behaviors.length)}
        </span>
      </div>

      <div
        className={clsx(classes.content, dragging && classes.dragging)}
        ref={ref}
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
        ) : behaviors.length ? (
          <div className={classes.behaviorsList} role="list">
            {behaviors.map(({ behaviorId }) => (
              <div
                key={behaviorId}
                className={classes.behaviorItem}
                role="listitem"
              >
                <span className={classes.behaviorName}>
                  {behaviorNames.get(behaviorId) ?? 'Поведение'}
                </span>

                <div className={classes.actions}>
                  <button
                    type="button"
                    className={clsx(
                      classes.iconButton,
                      commentsFor === behaviorId && classes.iconButtonActive,
                    )}
                    onClick={() => onCommentToggle(behaviorId)}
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
                        onSelect: () => onDeleteBehavior(behaviorId),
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
            onClose={onCommentClose}
            onAdd={onAddComment}
            onEdit={onEditComment}
            onDelete={onDeleteComment}
          />
        )}
      </div>
    </section>
  );
}
