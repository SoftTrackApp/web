import classes from './participants-page.module.css';
import { useState } from 'react';
import {
  useGroupOptions,
  useParticipants,
  type Participant,
  type ParticipantRole,
} from '@/entities/participant';
import { EditParticipantDialog } from '@/features/participants';
import { AccessDenied } from '@/shared/ui/access-denied/access-denied';
import { can, useSession } from '@/features/session';
import { ParticipantsToolbar } from './participants-toolbar';
import { ParticipantsTable } from './participants-table';
import { ParticipantsSkeleton } from './participants-skeleton';

export function ParticipantsPage() {
  const session = useSession();

  const participants = useParticipants();
  const groupOptions = useGroupOptions();

  const [search, setSearch] = useState('');
  const [role, setRole] = useState<ParticipantRole | null>(null);
  const [group, setGroup] = useState<string | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [editing, setEditing] = useState<Participant | null>(null);

  if (!session.isPending && !can(session.data?.role, 'groups')) {
    return <AccessDenied text="Управление участниками доступно администратору." />;
  }

  const groups = groupOptions.data ?? [];
  const list = participants.data ?? [];

  const filtered = list.filter((participant) => {
    const query = search.trim().toLowerCase();
    const fullName =
      `${participant.firstName} ${participant.lastName}`.toLowerCase();

    if (query && !fullName.includes(query)) return false;
    if (role && participant.role !== role) return false;
    if (group && !participant.groups.includes(group)) return false;

    return true;
  });

  const toggle = (id: number) => {
    setSelected((state) =>
      state.includes(id) ? state.filter((item) => item !== id) : [...state, id],
    );
  };

  const toggleAll = () => {
    setSelected((state) =>
      state.length === filtered.length ? [] : filtered.map((item) => item.id),
    );
  };

  return (
    <div className={classes.page}>
      <div className={classes.head}>
        <h1 className={classes.title}>Управление участниками</h1>
      </div>

      <div className={classes.content}>
        <ParticipantsToolbar
          search={search}
          onSearchChange={setSearch}
          role={role}
          onRoleChange={setRole}
          group={group}
          onGroupChange={setGroup}
          groups={groups}
        />

        {participants.isLoading ? (
          <ParticipantsSkeleton />
        ) : (
          <ParticipantsTable
            participants={filtered}
            selected={selected}
            onToggle={toggle}
            onToggleAll={toggleAll}
            onEdit={setEditing}
          />
        )}

        {participants.isError && (
          <span className={classes.error}>Не удалось загрузить участников</span>
        )}
      </div>

      {editing && (
        <EditParticipantDialog
          participant={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}