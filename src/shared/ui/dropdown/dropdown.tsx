import classes from './dropdown.module.css';
import clsx from 'clsx';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check } from 'lucide-react';

export interface DropdownItem {
  label: string;
  onSelect?: () => void;
  checked?: boolean;
  danger?: boolean;
}

interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  width?: number;
  align?: 'start' | 'end';
  className?: string;
  triggerClassName?: string;
  variant?: 'menu' | 'checkbox' | 'select';
  panelOffset?: number;
}

export function Dropdown({
  trigger,
  items,
  width = 240,
  align = 'start',
  className,
  triggerClassName,
  variant = 'menu',
  panelOffset = 4,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open) return;

    const place = () => {
      if (!panelRef.current || !triggerRef.current) return;

      const panel = panelRef.current;
      const rect = triggerRef.current.getBoundingClientRect();

      const vw = document.documentElement.clientWidth;
      const vh = document.documentElement.clientHeight;
      const panelWidth = panel.offsetWidth;
      const panelHeight = panel.offsetHeight;

      const start = align === 'end' ? rect.right - panelWidth : rect.left;
      const left = Math.max(8, Math.min(start, vw - 8 - panelWidth));

      const below = rect.bottom + panelOffset;
      const above = rect.top - panelOffset - panelHeight;

      let top = below;

      if (below + panelHeight > vh - 8) {
        top = above >= 8 ? above : Math.max(8, vh - 8 - panelHeight);
      }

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
  }, [open, align, panelOffset]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;

      if (!rootRef.current?.contains(target) && !panelRef.current?.contains(target)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className={clsx(classes.root, className)} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        data-open={open}
        className={clsx(classes.trigger, triggerClassName)}
        onClick={() => setOpen(!open)}
      >
        {trigger}
      </button>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            data-dropdown-panel=""
            className={clsx(
              classes.panel,
              align === 'end' && classes.panelEnd,
              variant === 'menu' && classes.panelMenu,
            )}
            style={{ width: `min(${width}px, calc(100vw - 32px))` }}
          >
            {items.map((item, index) => (
              <button
                key={`${item.label}-${index}`}
                type="button"
                className={clsx(
                  classes.item,
                  variant === 'menu' && classes.itemMenu,
                  item.danger && classes.danger,
                )}
                onClick={() => {
                  setOpen(false);
                  item.onSelect?.();
                }}
              >
                {variant === 'checkbox' && (
                  <span
                    className={clsx(
                      classes.box,
                      item.checked && classes.boxChecked,
                    )}
                  >
                    {item.checked && (
                      <Check size={12} strokeWidth={4} className={classes.boxCheck} />
                    )}
                  </span>
                )}

                <span className={clsx(classes.label, item.checked && classes.checked)}>
                  {item.label}
                </span>

                {variant === 'select' && item.checked && (
                  <Check size={20} strokeWidth={2} className={classes.checkRight} />
                )}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}
