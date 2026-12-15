import classes from './dropdown.module.css';
import clsx from 'clsx';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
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
  const panelRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open || !panelRef.current) return;

    const panel = panelRef.current;
    panel.style.transform = '';

    const rect = panel.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;

    const shiftX = Math.max(8 - rect.left, Math.min(0, vw - 8 - rect.right));
    const shiftY = Math.min(0, vh - 8 - rect.bottom);

    const parts: string[] = [];

    if (shiftX !== 0) parts.push(`translateX(${shiftX}px)`);
    if (shiftY < 0) parts.push(`translateY(${shiftY}px)`);

    panel.style.transform = parts.join(' ');
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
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
        type="button"
        data-open={open}
        className={clsx(classes.trigger, triggerClassName)}
        onClick={() => setOpen(!open)}
      >
        {trigger}
      </button>

      {open && (
        <div
          ref={panelRef}
          className={clsx(
            classes.panel,
            align === 'end' && classes.panelEnd,
            variant === 'menu' && classes.panelMenu,
          )}
          style={{ width: `min(${width}px, calc(100vw - 32px))`, top: `calc(100% + ${panelOffset}px)` }}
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
        </div>
      )}
    </div>
  );
}
