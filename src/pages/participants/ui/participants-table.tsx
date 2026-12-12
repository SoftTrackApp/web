import classes from './participants-table.module.css';
import clsx from 'clsx';
import { MoreVertical } from 'lucide-react';
import { Dropdown } from '@/shared/ui/dropdown';
import { RoleBadge } from './role-badge';
import type { Participant } from '@/entities/participant';

interface ParticipantsTableProps {
  participants: Participant[];
  selected: number[];
  onToggle: (id: number) => void;
  onToggleAll: () => void;
  onEdit: (participant: Participant) => void;
}

export function ParticipantsTable({
  participants,
  selected,
  onToggle,
  onToggleAll,
  onEdit,
}: ParticipantsTableProps) {
  const allSelected =
    participants.length > 0 && selected.length === participants.length;

  return (
    <div className={classes.wrapper}>
      <table className={classes.table}>
        <colgroup>
          <col className={classes.colCheck} />
          <col />
          <col />
          <col />
          <col />
        </colgroup>

        <thead>
          <tr>
            <th className={classes.checkHead}>
              <input
                type="checkbox"
                className={classes.checkbox}
                checked={allSelected}
                onChange={onToggleAll}
                aria-label="Выбрать всех"
              />
            </th>
            <th>Участник</th>
            <th>Группы</th>
            <th>Роль</th>
            <th />
          </tr>
        </thead>

        <tbody>
          {participants.length === 0 && (
            <tr>
              <td className={classes.emptyCell} colSpan={5}>
                Ничего не найдено
              </td>
            </tr>
          )}

          {participants.map((participant) => (
            <tr key={participant.id}>
              <td className={classes.checkCell}>
                <input
                  type="checkbox"
                  className={classes.checkbox}
                  checked={selected.includes(participant.id)}
                  onChange={() => onToggle(participant.id)}
                  aria-label="Выбрать участника"
                />
              </td>

              <td>
                <span className={classes.name}>
                  {participant.firstName} {participant.lastName}
                </span>
              </td>

              <td>
                {participant.role === 'ученик' && (
                  <div className={classes.groups}>
                    {participant.groups.map((group) => (
                      <span key={group} className={classes.group}>
                        {group}
                      </span>
                    ))}
                  </div>
                )}
              </td>

              <td>
                <RoleBadge role={participant.role} />
              </td>

              <td className={classes.actions}>
                <Dropdown
                  trigger={<MoreVertical size={20} strokeWidth={2} />}
                  items={[
                    {
                      label: 'Отредактировать',
                      onSelect: () => onEdit(participant),
                    },
                  ]}
                  align="end"
                  panelOffset={9}
                  triggerClassName={clsx(classes.kebab)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}