import classes from './comments-popup.module.css';
import { useEffect, useRef, useState } from 'react';
import { ArrowUp, MoreVertical, X } from 'lucide-react';
import { Dropdown } from '@/shared/ui/dropdown';
import type { IRecord } from '@/entities/record';

interface CommentsPopupProps {
  name: string;
  comments: IRecord[];
  onClose: () => void;
  onAdd: (text: string) => Promise<void>;
  onEdit: (record: IRecord, text: string) => Promise<void>;
  onDelete: (record: IRecord) => void;
}

export function CommentsPopup({
  name,
  comments,
  onClose,
  onAdd,
  onEdit,
  onDelete,
}: CommentsPopupProps) {
  const [value, setValue] = useState('');
  const [editing, setEditing] = useState<IRecord | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [editing]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', onPointerDown);

    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [onClose]);

  const submit = async () => {
    const text = value.trim();

    if (!text) return;

    if (editing) {
      await onEdit(editing, text);
      setEditing(null);
    } else {
      await onAdd(text);
    }

    setValue('');
  };

  const startEdit = (record: IRecord) => {
    setEditing(record);
    setValue(record.comment ?? '');
  };

  return (
    <>
      <div className={classes.backdrop} onClick={onClose} />

      <div className={classes.popup} ref={rootRef}>
        <div className={classes.head}>
          <h2 className={classes.title}>Комментарии</h2>

          <button
            type="button"
            className={classes.close}
            onClick={onClose}
            aria-label="Закрыть"
          >
            <X size={20} />
          </button>
        </div>

        <p className={classes.subtitle}>{name}</p>

        {comments.length > 0 && (
          <div className={classes.comments}>
            {comments.map((record) => (
              <div key={record.id} className={classes.comment}>
                <span className={classes.commentText}>{record.comment}</span>

                <Dropdown
                  trigger={<MoreVertical size={16} />}
                  triggerClassName={classes.kebab}
                  items={[
                    {
                      label: 'Отредактировать',
                      onSelect: () => startEdit(record),
                    },
                    { label: 'Удалить', onSelect: () => onDelete(record) },
                  ]}
                />
              </div>
            ))}
          </div>
        )}

        <div className={classes.inputWrapper}>
          <input
            ref={inputRef}
            className={classes.input}
            placeholder="Введите комментарий"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                submit();
              }

              if (e.key === 'Escape' && editing) {
                setEditing(null);
                setValue('');
              }
            }}
          />

          <button
            type="button"
            className={classes.send}
            onClick={submit}
            disabled={!value.trim()}
            aria-label="Отправить"
          >
            <ArrowUp size={20} />
          </button>
        </div>
      </div>
    </>
  );
}
