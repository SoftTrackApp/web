import classes from './edit-participant-dialog.module.css';
import clsx from 'clsx';
import { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { Dialog } from '@/shared/ui/dialog/dialog';
import { Dropdown } from '@/pages/participants/ui/dropdown';
import {
  roleLabels,
  roleOrder,
  type Participant,
  type ParticipantRole,
} from '@/entities/participant';

interface EditParticipantDialogProps {
  participant: Participant;
  onClose: () => void;
}

export function EditParticipantDialog({
  participant,
  onClose,
}: EditParticipantDialogProps) {
  const [name, setName] = useState(
    `${participant.firstName} ${participant.lastName}`,
  );
  const [login, setLogin] = useState(participant.login);
  const [group, setGroup] = useState(participant.groups[0] ?? '');
  const [role, setRole] = useState<ParticipantRole>(participant.role);

  return (
    <Dialog onClose={onClose} className={classes.dialog}>
      <div className={classes.head}>
        <h2 className={classes.title}>Редактирование участника</h2>

        <button
          type="button"
          className={classes.close}
          onClick={onClose}
          aria-label="Закрыть"
        >
          <X size={20} strokeWidth={2} />
        </button>
      </div>

      <div className={classes.form}>
        <input
          className={classes.input}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Имя и фамилия"
        />

        <div className={classes.row}>
          <input
            className={classes.input}
            value={login}
            onChange={(event) => setLogin(event.target.value)}
            placeholder="Логин"
          />

          {role === 'ученик' && (
            <input
              className={classes.input}
              value={group}
              onChange={(event) => setGroup(event.target.value)}
              placeholder="Группа"
            />
          )}
        </div>

        <Dropdown
          className={classes.selectRoot}
          triggerClassName={clsx(classes.input, classes.select)}
          variant="select"
          width={534}
          panelOffset={8.5}
          trigger={
            <>
              <span className={classes.selectValue}>{roleLabels[role]}</span>
              <ChevronDown
                size={20}
                strokeWidth={2}
                className={classes.chevron}
              />
            </>
          }
          items={roleOrder.map((item) => ({
            label: roleLabels[item],
            checked: role === item,
            onSelect: () => setRole(item),
          }))}
        />
      </div>

      <button type="button" className={classes.primary} onClick={onClose}>
        Сохранить
      </button>

      <button type="button" className={classes.secondary} onClick={onClose}>
        Отмена
      </button>
    </Dialog>
  );
}