import classes from './behaviors-sidebar.module.css';
import { Select } from '@/shared/ui/select/select';
import { BoardEntity, type Board } from '@/entities/board';
import { BehaviorItem } from './behavior-item';
import { useBehaviorSets } from '@/entities/behavior-set';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';

const PAGE_SIZE = 10;

interface BehaviorsSidebarProps {
  board: Board;
  onBehaviorClick: (behaviorId: number) => void;
}

type Option = {
  label: string;
  value: number;
};

export function BehaviorsSidebar({
  board,
  onBehaviorClick,
}: BehaviorsSidebarProps) {
  const setBehaviorSetId = BoardEntity.useSetBehaviorSetId();

  const behaviorSets = useBehaviorSets();

  const [page, setPage] = useState(0);

  const behaviorSet = behaviorSets.data?.find(
    (bs) => bs.id === board.behaviorSetId,
  );

  useEffect(() => {
    setPage(0);
  }, [behaviorSet?.id]);

  if (behaviorSets.isPending) return null;
  if (behaviorSets.error) return <span>{behaviorSets.error.message}</span>;

  const behaviorSetOptions = behaviorSets.data.map((bs) => ({
    label: bs.name,
    value: bs.id,
  }));

  const currentOption = behaviorSetOptions.find(
    (bs) => bs.value === behaviorSet?.id,
  );

  const onBehaviorSetChange = (newBehaviorSet: Option) => {
    setBehaviorSetId.mutate(newBehaviorSet.value);
  };

  const behaviors = behaviorSet?.behaviors ?? [];
  const totalPages = Math.max(1, Math.ceil(behaviors.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages - 1);
  const pageBehaviors = behaviors.slice(
    currentPage * PAGE_SIZE,
    currentPage * PAGE_SIZE + PAGE_SIZE,
  );

  return (
    <section className={classes.sideSection}>
      <Select
        onChange={(b) => onBehaviorSetChange(b as Option)}
        value={currentOption}
        options={behaviorSetOptions}
        isSearchable={false}
      />

      <div className={classes.behaviorsList} role="list">
        {pageBehaviors.map((b) => (
          <BehaviorItem
            key={b.id}
            behavior={b}
            onClick={() => onBehaviorClick(b.id)}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <div className={classes.pagination}>
          <button
            type="button"
            className={classes.pageButton}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={currentPage === 0}
            aria-label="Предыдущая страница"
          >
            <ChevronLeft size={18} />
          </button>

          <span className={classes.pageInfo}>
            {currentPage + 1} / {totalPages}
          </span>

          <button
            type="button"
            className={classes.pageButton}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={currentPage === totalPages - 1}
            aria-label="Следующая страница"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
