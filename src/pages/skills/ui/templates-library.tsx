import classes from './templates-library.module.css';
import clsx from 'clsx';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Plus, Search } from 'lucide-react';
import { DotsMenu } from './dots-menu';
import { createUuid } from '@/shared/lib/uuid';
import type { SkillTemplate } from '../model/types';

interface TemplatesLibraryProps {
  templates: SkillTemplate[];
  onChange: (list: SkillTemplate[]) => void;
  trigger: ReactNode;
  triggerClassName?: string;
  flip?: boolean;
  onSelect?: (template: SkillTemplate) => void;
}

export function TemplatesLibrary({
  templates,
  onChange,
  trigger,
  triggerClassName,
  flip = false,
  onSelect,
}: TemplatesLibraryProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open || !panelRef.current) return;

    const panel = panelRef.current;
    panel.style.transform = '';

    const rect = panel.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;

    const shiftX = Math.max(8 - rect.left, Math.min(0, vw - 8 - rect.right));
    const shiftY = Math.min(0, vh - 8 - rect.bottom);

    const parts: string[] = [];

    if (shiftX !== 0) parts.push(`translateX(${shiftX}px)`);
    if (shiftY < 0) parts.push(`translateY(${shiftY}px)`);

    panel.style.transform = parts.join(' ');
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onMouseDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [open]);

  const visible = templates.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const commitName = () => {
    const name = draftName.trim();

    if (editingId) {
      const current = templates.find((item) => item.id === editingId);

      if (name) {
        onChange(templates.map((item) => (item.id === editingId ? { ...item, name } : item)));
      } else if (current && !current.name) {
        onChange(templates.filter((item) => item.id !== editingId));
      }
    }

    setEditingId(null);
  };

  const create = () => {
    const template = { id: createUuid(), name: '' };
    onChange([...templates, template]);
    setEditingId(template.id);
    setDraftName('');
  };

  return (
    <div className={classes.root} ref={rootRef}>
      <button
        type="button"
        className={clsx(classes.trigger, triggerClassName)}
        onClick={() => setOpen((state) => !state)}
      >
        {trigger}
      </button>

      {open && (
        <div className={clsx(classes.panel, flip && classes.panelFlip)} ref={panelRef}>
          <div className={classes.head}>
            <span className={classes.title}>Шаблоны soft skills</span>
            <button type="button" className={classes.create} onClick={create}>
              <Plus size={16} strokeWidth={1.33} />
              Создать
            </button>
          </div>

          <label className={classes.search}>
            <Search size={20} strokeWidth={2} />
            <input
              className={classes.input}
              placeholder="Найти..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>

          <div className={classes.list}>
            {visible.map((template) => (
              <div key={template.id} className={classes.row}>
                {editingId === template.id ? (
                  <input
                    className={classes.rowInput}
                    value={draftName}
                    autoFocus
                    placeholder="Название шаблона"
                    onChange={(event) => setDraftName(event.target.value)}
                    onFocus={(event) => event.currentTarget.select()}
                    onClick={(event) => {
                      const input = event.currentTarget;
                      if (event.detail === 1 && input.selectionStart === input.selectionEnd) {
                        input.select();
                      }
                    }}
                    onBlur={commitName}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') commitName();
                    }}
                  />
                ) : onSelect ? (
                  <button
                    type="button"
                    className={classes.rowName}
                    onClick={() => {
                      onSelect(template);
                      setOpen(false);
                    }}
                  >
                    {template.name}
                  </button>
                ) : (
                  <span className={classes.rowName}>{template.name}</span>
                )}

                <DotsMenu
                  className={classes.dots}
                  items={[
                    {
                      label: 'Отредактировать',
                      onSelect: () => {
                        setEditingId(template.id);
                        setDraftName(template.name);
                      },
                    },
                    {
                      label: 'Удалить',
                      onSelect: () =>
                        onChange(templates.filter((item) => item.id !== template.id)),
                    },
                  ]}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
