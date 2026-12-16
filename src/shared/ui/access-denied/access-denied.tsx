import classes from './access-denied.module.css';
import { Typography } from '@/shared/ui/typography/typography';

interface AccessDeniedProps {
  text: string;
}

export function AccessDenied({ text }: AccessDeniedProps) {
  return (
    <div className={classes.wrapper}>
      <Typography className={classes.title} variant="h2">
        Нет доступа
      </Typography>

      <Typography className={classes.text}>{text}</Typography>
    </div>
  );
}
