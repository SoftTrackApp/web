import classes from './templates-dialog.module.css';
import clsx from 'clsx';
import { useEffect, useState } from 'react';
import { Pencil, Plus, Search, X } from 'lucide-react';
import { DotsMenu } from './dots-menu';
import { createUuid } from '@/shared/lib/uuid';
import type { BehaviorTemplate, SkillTemplate } from '../model/types';

interface TemplatesDialogProps {
  templates: BehaviorTemplate[];
  onTemplatesChange: (list: BehaviorTemplate[]) => void;
  skillTemplates: SkillTemplate[];
  onSubmit: (values: { name: string; skills: string[] }) => void;
  onClose: () => void;
}

export function TemplatesDialog({
  templates,
  onTemplatesChange,
  skillTemplates,
  onSubmit,
  onClose,
}: TemplatesDialogProps) {
  const [selectedId, setSelectedId] = useState<string | null>(templates[0]?.id ?? null);
  const [name, setName] = useState(templates[0]?.name ?? '');
  const [skills, setSkills] = useState<string[]>(templates[0]?.skills ?? []);
  const [editing, setEditing] = useState(false);
  const [creating, setCreating] = useState(false);
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const select = (template: BehaviorTemplate) => {
    setSelectedId(template.id);
    setName(template.name);
    setSkills(template.skills);
    setCreating(false);
  };

  const editTemplate = (template: BehaviorTemplate) => {
    select(template);
    setEditing(true);
  };

  const removeTemplate = (id: string) => {
    const next = templates.filter((item) => item.id !== id);
    onTemplatesChange(next);

    if (selectedId === id && next[0]) {
      select(next[0]);
    }
  };

  const createTemplate = () => {
    setSelectedId(null);
    setName('');
    setSkills([]);
    setEditing(true);
    setCreating(true);
    setQuery('');
  };

  const addSkill = () => {
    setAdding(true);
    setNewSkill('');
  };

  const commitNewSkill = () => {
    const value = newSkill.trim();

    if (value && !skills.includes(value)) {
      setSkills((state) => [...state, value]);
    }

    setAdding(false);
    setNewSkill('');
  };

  const submit = () => {
    const cleanName = name.trim();

    if (!cleanName) return;

    if (creating) {
      const template = { id: createUuid(), name: cleanName, skills };
      onTemplatesChange([...templates, template]);
      setSelectedId(template.id);
      setCreating(false);
      setEditing(false);
      return;
    }

    if (editing) {
      onTemplatesChange(
        templates.map((item) =>
          item.id === selectedId ? { ...item, name: cleanName, skills } : item,
        ),
      );
      setEditing(false);
      return;
    }

    onSubmit({ name: cleanName, skills });
  };

  const visible = templates.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className={classes.overlay} onMouseDown={onClose}>
      <div className={classes.panel} onMouseDown={(event) => event.stopPropagation()}>
        <button type="button" className={classes.close} onClick={onClose} aria-label="Закрыть">
          <X size={20} strokeWidth={2} />
        </button>

        <div className={classes.left}>
          <div className={classes.head}>
            <span className={classes.title}>Шаблоны поведений</span>
            <button type="button" className={classes.create} onClick={createTemplate}>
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
              <div
                key={template.id}
                className={clsx(classes.item, template.id === selectedId && classes.itemActive)}
              >
                <button
                  type="button"
                  className={classes.itemName}
                  onClick={() => select(template)}
                >
                  {template.name}
                </button>

                <DotsMenu
                  className={classes.dots}
                  items={[
                    {
                      label: 'Отредактировать',
                      onSelect: () => editTemplate(template),
                    },
                    {
                      label: 'Удалить',
                      onSelect: () => removeTemplate(template.id),
                    },
                  ]}
                />
              </div>
            ))}
          </div>
        </div>

        <div className={classes.right}>
          <span className={classes.subtitle}>Состав шаблона</span>

          <div className={classes.nameRow}>
            {editing ? (
              <input
                className={classes.nameInput}
                value={name}
                autoFocus
                placeholder="Название шаблона"
                onChange={(event) => setName(event.target.value)}
                onFocus={(event) => event.currentTarget.select()}
                onClick={(event) => {
                  const input = event.currentTarget;
                  if (event.detail === 1 && input.selectionStart === input.selectionEnd) {
                    input.select();
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') submit();
                }}
              />
            ) : (
              <span className={classes.name}>{name}</span>
            )}

            {!editing && (
              <button type="button" className={classes.edit} onClick={() => setEditing(true)}>
                <Pencil size={16} strokeWidth={1.33} />
                Редактировать
              </button>
            )}
          </div>

          <div className={classes.skills}>
            {skills.map((skill, index) => (
              <div key={`${skill}-${index}`} className={classes.skill}>
                <span className={classes.skillName}>{skill}</span>

                {editing && (
                  <button
                    type="button"
                    className={classes.skillRemove}
                    onClick={() => setSkills((state) => state.filter((_, i) => i !== index))}
                    aria-label="Убрать"
                  >
                    <X size={16} strokeWidth={1.33} />
                  </button>
                )}
              </div>
            ))}

            {editing && adding && (
              <div className={classes.skill}>
                <input
                  className={classes.skillAddInput}
                  list="dialog-skill-options"
                  value={newSkill}
                  autoFocus
                  placeholder="Название soft skill"
                  onChange={(event) => setNewSkill(event.target.value)}
                  onBlur={commitNewSkill}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') commitNewSkill();
                    if (event.key === 'Escape') {
                      event.stopPropagation();
                      setAdding(false);
                      setNewSkill('');
                    }
                  }}
                />
              </div>
            )}
          </div>

          <datalist id="dialog-skill-options">
            {skillTemplates.map((template) => (
              <option key={template.id} value={template.name} />
            ))}
          </datalist>

          {editing && (
            <button type="button" className={classes.addSkill} onClick={addSkill}>
              <Plus size={16} strokeWidth={1.33} />
              Добавить soft skill
            </button>
          )}

          <button
            type="button"
            className={classes.submit}
            onClick={submit}
            disabled={editing && !name.trim()}
          >
            {editing ? (
              'Сохранить изменения'
            ) : (
              <>
                <Plus size={20} strokeWidth={2} />
                Добавить в доску
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
