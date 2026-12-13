import type { Behavior } from '@/entities/behavior-set';
import { useDraggable } from '@dnd-kit/react';
import clsx from 'clsx';
import classes from './behavior-item.module.css';

interface BehaviorItemProps {
  behavior: Behavior;
  added?: boolean;
  onClick: () => void;
}

export function BehaviorItem({ behavior, added, onClick }: BehaviorItemProps) {
  const { ref } = useDraggable({ id: `behavior-${behavior.id}` });

  return (
    <div
      className={clsx(classes.behaviorItem, added && classes.added)}
      ref={ref}
      role="listitem"
      onClick={() => {
        if (!added) onClick();
      }}
      data-title={behavior.name}
    >
      <span className={classes.name}>{behavior.name}</span>
    </div>
  );
}
