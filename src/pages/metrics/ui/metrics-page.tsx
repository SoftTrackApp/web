import classes from './metrics-page.module.css';
import clsx from 'clsx';
import { useMemo, useState } from 'react';
import { Typography } from '@/shared/ui/typography/typography';
import { useUsers } from '@/entities/user';
import { computeMetrics, useMetricsRecords } from '@/entities/metrics';
import { useSession } from '@/features/session';
import { Area, Bars, Ring } from './charts';

const DAY = 24 * 60 * 60 * 1000;

const number = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
});

const pad = (value: number) => String(value).padStart(2, '0');

const toInput = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const startOfDay = (value: string) =>
  new Date(`${value}T00:00:00`).getTime();

const endOfDay = (value: string) =>
  new Date(`${value}T23:59:59.999`).getTime();

const ratio = (value: number, base: number) =>
  base ? number.format(value) : '—';

const percent = (value: number, base: number) =>
  base ? `${number.format(value)}%` : '—';

const plural = (value: number, forms: [string, string, string]) => {
  const abs = Math.abs(value) % 100;
  const last = abs % 10;

  if (abs > 10 && abs < 20) return forms[2];
  if (last === 1) return forms[0];
  if (last >= 2 && last <= 4) return forms[1];
  return forms[2];
};

const presets = [
  { label: 'Неделя', days: 7 },
  { label: '2 недели', days: 14 },
  { label: '30 дней', days: 30 },
];

export function MetricsPage() {
  const session = useSession();

  const today = toInput(new Date());

  const [from, setFrom] = useState(() =>
    toInput(new Date(Date.now() - 13 * DAY)),
  );
  const [to, setTo] = useState(() => today);
  const [preset, setPreset] = useState<number | null>(14);

  const canView =
    session.data?.role === 'методист' ||
    session.data?.role === 'администратор';

  const users = useUsers({ enabled: canView });
  const records = useMetricsRecords(canView ? users.data : undefined);

  const metrics = useMemo(
    () =>
      users.data
        ? computeMetrics(
            users.data,
            records.data ?? [],
            startOfDay(from),
            endOfDay(to),
          )
        : null,
    [users.data, records.data, from, to],
  );

  const setPresetDays = (days: number) => {
    const end = new Date();
    const start = new Date(Date.now() - (days - 1) * DAY);

    setPreset(days);
    setFrom(toInput(start));
    setTo(toInput(end));
  };

  const changeFrom = (value: string) => {
    setPreset(null);
    setFrom(value);

    if (value > to) setTo(value);
  };

  const changeTo = (value: string) => {
    setPreset(null);
    setTo(value);

    if (value < from) setFrom(value);
  };

  const isPending =
    users.isPending || (!!users.data?.length && records.isPending);
  const isError = users.isError || records.isError;

  const courseLabel = metrics?.courseFallback ? 'все курсы' : '1–2 курс';

  return (
    <div className={classes.wrapper}>
      <title>Метрики - SoftTrack</title>

      <div className={classes.head}>
        <Typography variant="h2">Метрики</Typography>

        <div className={classes.controls}>
          <div className={classes.presets}>
            {presets.map((item) => (
              <button
                key={item.days}
                type="button"
                className={clsx(
                  classes.preset,
                  preset === item.days && classes.presetActive,
                )}
                onClick={() => setPresetDays(item.days)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className={classes.range}>
            <input
              type="date"
              className={classes.dateInput}
              value={from}
              max={to}
              onChange={(e) => changeFrom(e.target.value)}
            />

            <span className={classes.rangeDash}>—</span>

            <input
              type="date"
              className={classes.dateInput}
              value={to}
              min={from}
              max={today}
              onChange={(e) => changeTo(e.target.value)}
            />
          </div>
        </div>
      </div>

      {!canView && !session.isPending && (
        <Typography className={classes.state}>
          Метрики доступны методистам и администраторам.
        </Typography>
      )}

      {isPending && (
        <Typography className={classes.state}>Загрузка данных…</Typography>
      )}

      {isError && (
        <Typography className={classes.state}>
          Не удалось загрузить данные.
        </Typography>
      )}

      {canView && !isPending && !isError && metrics && (
        <>
          <section className={classes.hero}>
            <article
              className={classes.nsmCard}
              title="Среднее количество отметок на одного студента"
            >
              <div className={classes.nsmTop}>
                <div>
                  <span className={classes.eyebrow}>NSM</span>

                  <div className={classes.nsmValue}>
                    {ratio(metrics.nsm, metrics.students)}
                  </div>

                  <span className={classes.nsmCaption}>
                    отметок на студента
                  </span>
                </div>

                <span className={classes.badge}>{courseLabel}</span>
              </div>

              <Area data={metrics.daily} />

              <div className={classes.areaAxis}>
                <span>{dateFormat.format(startOfDay(from))}</span>
                <span>{dateFormat.format(endOfDay(to))}</span>
              </div>
            </article>

            <article
              className={classes.card}
              title="Студенты с отметками / все студенты курса"
            >
              <span className={classes.cardLabel}>Отмеченные студенты</span>

              <div className={classes.ringWrap}>
                <Ring value={metrics.coverage} />

                <div className={classes.ringText}>
                  <span className={classes.ringValue}>
                    {percent(metrics.coverage, metrics.students)}
                  </span>
                  <span className={classes.ringHint}>
                    {metrics.activeStudents} из {metrics.students}{' '}
                    {plural(metrics.students, [
                      'студента',
                      'студентов',
                      'студентов',
                    ])}
                  </span>
                </div>
              </div>
            </article>
          </section>

          <div className={classes.grid}>
            <article
              className={classes.card}
              title="Активные преподаватели / все преподаватели × 100%"
            >
              <span className={classes.cardLabel}>
                Активные преподаватели
              </span>

              <span className={classes.cardValue}>
                {percent(metrics.width, metrics.teachers)}
              </span>

              <div className={classes.progress}>
                <span style={{ width: `${metrics.width}%` }} />
              </div>

              <span className={classes.cardHint}>
                {metrics.activeTeachers} из {metrics.teachers}{' '}
                {plural(metrics.teachers, [
                  'преподавателя',
                  'преподавателей',
                  'преподавателей',
                ])}
              </span>
            </article>

            <article
              className={classes.card}
              title="Сессии с отметками / активные преподаватели"
            >
              <span className={classes.cardLabel}>
                Сессий на преподавателя
              </span>

              <span className={classes.cardValue}>
                {ratio(metrics.frequency, metrics.activeTeachers)}
              </span>

              <Bars data={metrics.teacherBars} />

              <span className={classes.cardHint}>
                {metrics.sessions} {plural(metrics.sessions, [
                  'сессия',
                  'сессии',
                  'сессий',
                ])}
              </span>
            </article>

            <article
              className={classes.card}
              title="Отметки студентов / сессии с отметками"
            >
              <span className={classes.cardLabel}>Отметок за сессию</span>

              <span className={classes.cardValue}>
                {ratio(metrics.depth, metrics.sessions)}
              </span>

              <Bars data={metrics.sessionBars} dense />

              <span className={classes.cardHint}>
                {metrics.marks} {plural(metrics.marks, [
                  'отметка',
                  'отметки',
                  'отметок',
                ])}
              </span>
            </article>
          </div>
        </>
      )}
    </div>
  );
}
