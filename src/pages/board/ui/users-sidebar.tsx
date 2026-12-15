import classes from './users-sidebar.module.css';
import clsx from 'clsx';
import { Check, ChevronLeft, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { User } from '@/entities/user';
import type { Board } from '@/entities/board';

interface UsersSidebarProps {
  board: Board;
  selectedUser: User | null;
  onUserSelect: (u: User) => void;
  onExit: () => void;
  counts?: Record<string, number>;
}

export function UsersSidebar({
  board,
  selectedUser,
  onUserSelect,
  onExit,
  counts,
}: UsersSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const users = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return board.users.filter((u) =>
      `${u.fName} ${u.lName}`.toLowerCase().includes(q),
    );
  }, [board, searchQuery]);

  return (
    <section className={classes.sideSection}>
      <button type="button" className={classes.homeLink} onClick={onExit}>
        <ChevronLeft size={20} />
        Вернуться на Главную
      </button>

      <div className={classes.search}>
        <Search size={18} className={classes.searchIcon} />
        <input
          className={classes.searchInput}
          placeholder="Найти"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className={classes.usersList} role="list">
        {users.map((u) => (
          <div
            key={u.id}
            className={clsx(
              classes.userItem,
              u.id === selectedUser?.id && classes.userItemSelected,
            )}
            onClick={() => onUserSelect(u)}
            role="listitem"
          >
            <span className={classes.userName}>
              {u.fName} {u.lName}
            </span>

            <span className={classes.userCount}>{counts?.[u.id] ?? 0}</span>

            {u.id === selectedUser?.id && (
              <Check size={20} className={classes.check} />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
