import classes from './dots-menu.module.css';
import clsx from 'clsx';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MoreVertical } from 'lucide-react';

interface MenuItem {
  label: string;
  onSelect: () => void;
}

interface DotsMenuProps {
  items: MenuItem[];
  className?: string;
}

export function DotsMenu({ items, className }: DotsMenuProps) {
  const [open, setOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open) return;

    const place = () => {
      if (!panelRef.current || !triggerRef.current) return;

      const panel = panelRef.current;
      const trigger = triggerRef.current.getBoundingClientRect();

      const vw = document.documentElement.clientWidth;
      const vh = document.documentElement.clientHeight;
      const width = panel.offsetWidth;
      const height = panel.offsetHeight;

      const left = Math.max(8, Math.min(trigger.left, vw - 8 - width));

      const below = trigger.bottom + 4;
      const top = below + height <= vh - 8 ? below : Math.max(8, trigger.top - 4 - height);

      panel.style.left = `${left}px`;
      panel.style.top = `${top}px`;
    };

    place();

    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);

    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;

      if (!rootRef.current?.contains(target) && !panelRef.current?.contains(target)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [open]);

  return (
    <div className={classes.root} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className={clsx(classes.trigger, open && classes.triggerOpen, className)}
        onClick={() => setOpen((state) => !state)}
        aria-label="Действия"
      >
        <MoreVertical size={20} />
      </button>

      {open &&
        createPortal(
          <div className={classes.panel} ref={panelRef}>
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                className={classes.item}
                onClick={() => {
                  setOpen(false);
                  item.onSelect();
                }}
              >
                {item.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}
