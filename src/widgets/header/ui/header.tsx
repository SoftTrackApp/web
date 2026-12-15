import classes from './header.module.css';
import clsx from 'clsx';
import { NavLink } from 'react-router';
import { Button } from '@/shared/ui/button/button';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { BoardEntity } from '@/entities/board';
import { can, useSession, useLogout } from '@/features/session';

const navLinks = [
  { name: 'Главная', to: '/', permission: null },
  { name: 'Доска оценивания', to: '/board', permission: 'evaluate' },
] as const;

export function Header() {
  const { data: board } = BoardEntity.useBoard();
  const clearBoard = BoardEntity.useClearBoard();

  const session = useSession();

  const logout = useLogout();

  const isMetrics = can(session.data?.role, 'metrics');

  const [open, setOpen] = useState(false);

  return (
    <header className={classes.header}>
      <nav className={classes.nav}>
        {navLinks.map(
          (link) =>
            (!link.permission || can(session.data?.role, link.permission)) && (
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
          {isMetrics && (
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
        <div className={classes.mobileOverlay}>
          <button
            type="button"
            className={classes.mobileClose}
            onClick={() => setOpen(false)}
            aria-label="Закрыть меню"
          >
            <X size={24} />
          </button>

          <nav className={classes.mobileNav}>
            {navLinks.map(
              (link) =>
                (!link.permission ||
                  can(session.data?.role, link.permission)) && (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      clsx(classes.mobileLink, isActive && classes.active)
                    }
                  >
                    {link.name}
                  </NavLink>
                ),
            )}

            {isMetrics && (
              <NavLink
                to="/metrics"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  clsx(classes.mobileLink, isActive && classes.active)
                }
              >
                Метрики
              </NavLink>
            )}

            {board?.currentBoard && (
              <button
                type="button"
                className={classes.mobileSave}
                onClick={() => {
                  clearBoard.mutate();
                  setOpen(false);
                }}
              >
                Сохранить доску
              </button>
            )}

            <button
              type="button"
              onClick={() => logout.mutate()}
              className={classes.mobileLogOut}
            >
              Выйти
            </button>
          </nav>
        </div>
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
