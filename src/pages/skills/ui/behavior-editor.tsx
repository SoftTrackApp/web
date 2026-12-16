import classes from './templates-dialog.module.css';
import { useEffect, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { DotsMenu } from './dots-menu';
import { createUuid } from '@/shared/lib/uuid';
import type { Behavior, SkillTemplate } from '../model/types';

interface BehaviorEditorProps {
  behavior: Behavior;
  templates: SkillTemplate[];
  onTemplatesChange: (list: SkillTemplate[]) => void;
  onSubmit: (values: { name: string; skills: string[] }) => void;
  onClose: () => void;
}

export function BehaviorEditor({
  behavior,
  templates,
  onTemplatesChange,
  onSubmit,
  onClose,
}: BehaviorEditorProps) {
  const [skills, setSkills] = useState(() => behavior.skills.map((skill) => skill.name));
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [adding, setAdding] = useState(false);
  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const visible = templates.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const commitName = () => {
    const name = draftName.trim();

    if (editingId) {
      const current = templates.find((item) => item.id === editingId);

      if (name) {
        onTemplatesChange(
          templates.map((item) => (item.id === editingId ? { ...item, name } : item)),
        );
      } else if (current && !current.name) {
        onTemplatesChange(templates.filter((item) => item.id !== editingId));
      }
    }

    setEditingId(null);
  };

  const createTemplate = () => {
    const template = { id: createUuid(), name: '' };
    onTemplatesChange([...templates, template]);
    setEditingId(template.id);
    setDraftName('');
  };

  const addSkill = (name: string) => {
    if (skills.includes(name)) return;
    setSkills((state) => [...state, name]);
  };

  const startAddingSkill = () => {
    setAdding(true);
    setNewSkill('');
  };

  const commitNewSkill = () => {
    const name = newSkill.trim();

    if (name && !skills.includes(name)) {
      setSkills((state) => [...state, name]);
    }

    setAdding(false);
    setNewSkill('');
  };

  const cancelNewSkill = () => {
    setAdding(false);
    setNewSkill('');
  };

  return (
    <div className={classes.overlay} onMouseDown={onClose}>
      <div className={classes.panel} onMouseDown={(event) => event.stopPropagation()}>
        <button type="button" className={classes.close} onClick={onClose} aria-label="Закрыть">
          <X size={20} />
        </button>

        <div className={classes.left}>
          <div className={classes.head}>
            <span className={classes.title}>Шаблоны soft skills</span>
            <button type="button" className={classes.create} onClick={createTemplate}>
              <Plus size={16} strokeWidth={1.33} />
              Создать
            </button>
          </div>

          <label className={classes.search}>
            <Search size={20} />
            <input
              className={classes.input}
              placeholder="Найти..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>

          <div className={classes.list}>
            {visible.map((template) => (
              <div key={template.id} className={classes.item}>
                {editingId === template.id ? (
                  <input
                    className={classes.itemName}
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
                ) : (
                  <button
                    type="button"
                    className={classes.itemName}
                    onClick={() => addSkill(template.name)}
                  >
                    {template.name}
                  </button>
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
                        onTemplatesChange(templates.filter((item) => item.id !== template.id)),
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
            <span className={classes.name}>{behavior.name}</span>
          </div>

          <div className={classes.skills}>
            {skills.map((skill, index) => (
              <div key={`${skill}-${index}`} className={classes.skill}>
                <span className={classes.skillName}>{skill}</span>

                <button
                  type="button"
                  className={classes.skillRemove}
                  onClick={() => setSkills((state) => state.filter((_, i) => i !== index))}
                  aria-label="Убрать"
                >
                  <X size={16} strokeWidth={1.33} />
                </button>
              </div>
            ))}

            {adding && (
              <div className={classes.skill}>
                <input
                  className={classes.skillAddInput}
                  list="editor-skill-options"
                  value={newSkill}
                  autoFocus
                  placeholder="Название soft skill"
                  onChange={(event) => setNewSkill(event.target.value)}
                  onBlur={commitNewSkill}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') commitNewSkill();
                    if (event.key === 'Escape') {
                      event.stopPropagation();
                      cancelNewSkill();
                    }
                  }}
                />
              </div>
            )}
          </div>

          <datalist id="editor-skill-options">
            {templates.map((template) => (
              <option key={template.id} value={template.name} />
            ))}
          </datalist>

          <button type="button" className={classes.addSkill} onClick={startAddingSkill}>
            <Plus size={16} strokeWidth={1.33} />
            Добавить soft skill
          </button>

          <button
            type="button"
            className={classes.submit}
            onClick={() => onSubmit({ name: behavior.name, skills })}
          >
            Сохранить изменения
          </button>
        </div>
      </div>
    </div>
  );
}
