import classes from './main-layout.module.css';
import { Navigate, Outlet, useLocation } from 'react-router';
import { Header } from '@/widgets/header';
import { useSession } from '@/features/session';

export function MainLayout() {
  const session = useSession();
  const location = useLocation();

  if (session.isPending) return null;
  if (!session.data) return <Navigate to="/signin" replace />;

  return (
    <>
      <Header />

      <main key={location.pathname} className={classes.content}>
        <Outlet />
      </main>
    </>
  );
}
