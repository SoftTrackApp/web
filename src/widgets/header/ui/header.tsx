import classes from './header.module.css';
import clsx from 'clsx';
import { NavLink } from 'react-router';
import { Button } from '@/shared/ui/button/button';
import { Menu } from 'lucide-react';
import { useState } from 'react';
import { BoardEntity } from '@/entities/board';
import { useSession, useLogout } from '@/features/session';

const navLinks = [
  { name: 'Главная', to: '/', restricted: false },
  { name: 'Доска оценивания', to: '/board', restricted: true },
  { name: 'Статистика', to: '/dashboard', restricted: false },
];

export function Header() {
  const { data: board } = BoardEntity.useBoard();
  const clearBoard = BoardEntity.useClearBoard();

  const session = useSession();

  const logout = useLogout();

  const isAdmin = session.data?.role === 'администратор';

  const [open, setOpen] = useState(false);

  return (
    <header className={classes.header}>
      <nav className={classes.nav}>
        {navLinks.map(
          (link) =>
            (!link.restricted || session.data?.role !== 'студент') && (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  clsx(classes.link, isActive && classes.active)
                }
              >
                {link.name}
              </NavLink>
            ),
        )}

        <div className={classes.buttons}>
          {isAdmin && (
            <NavLink
              to="/metrics"
              className={({ isActive }) =>
                clsx(classes.link, classes.metricsLink, isActive && classes.active)
              }
            >
              Метрики
            </NavLink>
          )}

          {board?.currentBoard && (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => clearBoard.mutate()}
              >
                Сохранить доску
              </Button>
              <span className={classes.divider} />
            </>
          )}

          <button onClick={() => logout.mutate()} className={classes.logOut}>
            Выйти
          </button>
        </div>
      </nav>

      {open && (
        <nav className={classes.mobileNav}>
          {navLinks.map(
            (link) =>
              (!link.restricted || session.data?.role !== 'студент') && (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    clsx(classes.link, isActive && classes.active)
                  }
                >
                  {link.name}
                </NavLink>
              ),
          )}

          {isAdmin && (
            <NavLink
              to="/metrics"
              className={({ isActive }) =>
                clsx(classes.link, isActive && classes.active)
              }
            >
              Метрики
            </NavLink>
          )}

          <button
            onClick={() => logout.mutate()}
            className={classes.mobileLogOut}
          >
            Выйти
          </button>
        </nav>
      )}

      <div className={classes.headerMobile}>
        {board?.currentBoard && !open && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => clearBoard.mutate()}
          >
            Сохранить доску
          </Button>
        )}

        <Button
          className={classes.menuButton}
          variant="icon"
          size="sm"
          onClick={() => setOpen((open) => !open)}
        >
          <Menu />
        </Button>
      </div>
    </header>
  );
}
