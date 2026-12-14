import classes from './exit-board-dialog.module.css';
import { Dialog } from '@/shared/ui/dialog/dialog';
import { Typography } from '@/shared/ui/typography/typography';
import { Button } from '@/shared/ui/button/button';

interface ExitBoardDialogProps {
  onClose: () => void;
  onConfirm: () => void;
}

export function ExitBoardDialog({ onClose, onConfirm }: ExitBoardDialogProps) {
  return (
    <Dialog onClose={onClose} className={classes.dialog}>
      <Typography variant="h2">Завершить работу с доской?</Typography>

      <Typography className={classes.text}>
        Все изменения сохранены. Вы всегда можете вернуться к редактированию
        оценок на этой доске.
      </Typography>

      <div className={classes.actions}>
        <Button size="lg" onClick={onConfirm}>
          Сохранить и выйти
        </Button>

        <Button size="lg" variant="outline" onClick={onClose}>
          Отмена
        </Button>
      </div>
    </Dialog>
  );
}
