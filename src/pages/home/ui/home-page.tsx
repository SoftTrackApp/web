import classes from './home-page.module.css';
import { useState } from 'react';
import { Link } from 'react-router';
import { ChartBarBig, ClipboardCheck, LibraryBig } from 'lucide-react';
import { Typography } from '@/shared/ui/typography/typography';
import { CreateBoardDialog } from '@/features/board';
import { ActionCard } from './action-card';
import { can, useSession } from '@/features/session';

export function HomePage() {
  const [showBoardDialog, setShowBoardDialog] = useState(false);

  const session = useSession();

  const role = session.data?.role;

  return (
    <div className={classes.wrapper}>
      <Typography variant="h1" className={classes.title}>
        Добро пожаловать в Soft Track
      </Typography>

      <div className={classes.cards}>
        {can(role, 'evaluate') && (
          <Link to="/board">
            <ActionCard
              title="Доска оценивания"
              description="Оценивайте soft skills учеников в реальном времени"
              icon={<ClipboardCheck size={64} />}
            />
          </Link>
        )}

        <Link to="/dashboard">
          <ActionCard
            title="Статистика"
            description="Отслеживайте динамику и успеваемость групп"
            icon={<ChartBarBig size={64} />}
          />
        </Link>

        {/* {can(role, 'groups') && ( */}
        {/*   <Link to="/participants"> */}
        {/*     <ActionCard */}
        {/*       title="Управление участниками" */}
        {/*       description="Участники, группы и роли" */}
        {/*       icon={<Users size={64} />} */}
        {/*     /> */}
        {/*   </Link> */}
        {/* )} */}

        {can(role, 'skills') && (
          <Link to="/skills">
            <ActionCard
              title="Библиотека навыков"
              description="Шаблоны поведений и soft skills"
              icon={<LibraryBig size={64} />}
            />
          </Link>
        )}
      </div>

      {showBoardDialog && (
        <CreateBoardDialog onClose={() => setShowBoardDialog(false)} />
      )}
    </div>
  );
}
