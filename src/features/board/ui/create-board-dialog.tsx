import classes from './create-model-dialog.module.css';
import { X } from 'lucide-react';
import { Controller, useForm, type SubmitHandler } from 'react-hook-form';
import { Dialog } from '@/shared/ui/dialog/dialog';
import { Typography } from '@/shared/ui/typography/typography';
import { Button } from '@/shared/ui/button/button';
import { Label } from '@/shared/ui/label/label';
import { Input } from '@/shared/ui/input/input';
import { ErrorMessage } from '@/shared/ui/error-message/error-message';
import { Select } from '@/shared/ui/select/select';
import { BoardEntity } from '@/entities/board';
import { useBehaviorSets } from '@/entities/behavior-set';
import { useGroups, useOtherGroups } from '@/entities/group';
import { createUuid } from '@/shared/lib/uuid';

interface CreateBoardDialogProps {
  onClose?: () => void;
}

type Inputs = {
  name: string;
  group?: {
    label: string;
    value: string;
  };
  subgroup?: {
    label: string;
    value: string;
  };
  behaviorSet: {
    label: string;
    value: number;
  };
};

export function CreateBoardDialog({ onClose }: CreateBoardDialogProps) {
  const {
    register,
    handleSubmit,
    control,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<Inputs>();

  const setBoard = BoardEntity.useSetBoard();

  const behaviorSets = useBehaviorSets();
  const groups = useGroups();
  const otherGroups = useOtherGroups();

  const onSubmit: SubmitHandler<Inputs> = (data) => {
    setBoard.mutate({
      id: createUuid(),
      name: data.name,
      users: [],
      groupName: data.group?.value,
      groupName2: data.subgroup?.value,
      behaviorSetId: data.behaviorSet.value,
    });
  };

  if (behaviorSets.isPending) return null;
  if (behaviorSets.error) return <span>{behaviorSets.error.message}</span>;

  if (groups.isPending) return null;
  if (groups.error) return <span>{groups.error.message}</span>;

  if (otherGroups.isPending) return null;
  if (otherGroups.error) return <span>{otherGroups.error.message}</span>;

  return (
    <Dialog onClose={onClose}>
      <div className={classes.top}>
        <Typography variant="h3">Создание доски оценивания</Typography>
        <Button variant="icon" size="sm" onClick={onClose}>
          <X />
        </Button>
      </div>

      <form className={classes.form} onSubmit={handleSubmit(onSubmit)}>
        <div className={classes.field}>
          <Label htmlFor="name">Название</Label>
          <Input
            placeholder="Введите название"
            id="name"
            error={errors.name !== undefined}
            {...register('name', { required: 'Введите название' })}
          />
          {errors.name && <ErrorMessage>{errors.name.message}</ErrorMessage>}
        </div>

        <div className={classes.field}>
          <Label htmlFor="group">Группа</Label>

          <Controller
            name="group"
            control={control}
            rules={{
              validate: (value) =>
                Boolean(value) ||
                Boolean(getValues('subgroup')) ||
                'Выберите группу или подгруппу',
            }}
            render={({ field }) => (
              <Select
                id="group"
                placeholder="Выберите группу"
                isClearable
                value={field.value}
                onChange={(value) => {
                  field.onChange(value);
                  void trigger('subgroup');
                }}
                options={groups.data.map((group) => ({
                  label: group.name,
                  value: group.name,
                }))}
              />
            )}
          />

          {errors.group && <ErrorMessage>{errors.group.message}</ErrorMessage>}
        </div>

        <div className={classes.field}>
          <Label htmlFor="subgroup">Подгруппа</Label>

          <Controller
            name="subgroup"
            control={control}
            rules={{
              validate: (value) =>
                Boolean(value) ||
                Boolean(getValues('group')) ||
                'Выберите группу или подгруппу',
            }}
            render={({ field }) => (
              <Select
                id="subgroup"
                placeholder="Выберите подгруппу"
                isClearable
                value={field.value}
                onChange={(value) => {
                  field.onChange(value);
                  void trigger('group');
                }}
                options={otherGroups.data.map((group) => ({
                  label: group.name,
                  value: group.name,
                }))}
              />
            )}
          />

          {errors.subgroup && (
            <ErrorMessage>{errors.subgroup.message}</ErrorMessage>
          )}
        </div>

        <div className={classes.field}>
          <Label htmlFor="behavior-set">Набор поведений</Label>

          <Controller
            name="behaviorSet"
            control={control}
            rules={{ required: 'Выберите набор поведений' }}
            render={({ field }) => (
              <Select
                id="behavior-set"
                placeholder="Выберите набор поведений"
                value={field.value}
                onChange={field.onChange}
                options={behaviorSets.data.map((bs) => ({
                  label: bs.name,
                  value: bs.id,
                }))}
              />
            )}
          />

          {errors.behaviorSet && (
            <ErrorMessage>{errors.behaviorSet.message}</ErrorMessage>
          )}
        </div>

        <Button type="submit" size="lg">
          Создать
        </Button>
      </form>
    </Dialog>
  );
}
