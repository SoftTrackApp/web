import classes from './metrics-page.module.css';
import clsx from 'clsx';
import { useState } from 'react';
import { Typography } from '@/shared/ui/typography/typography';
import { useMetrics, type CourseStats } from '@/entities/metrics';
import { can, useSession } from '@/features/session';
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

const startOfDay = (value: string) => new Date(`${value}T00:00:00`);

const endOfDay = (value: string) => new Date(`${value}T23:59:59.999`);

const parseDay = (value: string) => new Date(`${value}T00:00:00`);

const percent = (value: number) => `${number.format(value)}%`;

const plural = (value: number, forms: [string, string, string]) => {
  const abs = Math.abs(value) % 100;
  const last = abs % 10;

  if (abs > 10 && abs < 20) return forms[2];
  if (last === 1) return forms[0];
  if (last >= 2 && last <= 4) return forms[1];
  return forms[2];
};

const courseLabel = (courseCn: string) => {
  const match = /^k(\d+)$/.exec(courseCn);

  return match ? `${match[1]} курс` : courseCn;
};

function CourseCard({ stats }: { stats: CourseStats }) {
  return (
    <article
      className={classes.card}
      title="Студенты с отметками / все студенты курса"
    >
      <div className={classes.cardHead}>
        <span className={classes.cardLabel}>Доля отмеченных студентов</span>
        <span className={classes.badge}>{courseLabel(stats.courseCn)}</span>
      </div>

      <div className={classes.ringWrap}>
        <Ring value={stats.markedPercent} />

        <div className={classes.ringText}>
          <span className={classes.ringValue}>
            {stats.totalStudents ? percent(stats.markedPercent) : '—'}
          </span>

          <span className={classes.ringHint}>
            {stats.totalStudents
              ? `${stats.markedStudents} из ${stats.totalStudents} ${plural(
                  stats.totalStudents,
                  ['студента', 'студентов', 'студентов'],
                )}`
              : 'нет студентов'}
          </span>
        </div>
      </div>
    </article>
  );
}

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

  const canView = can(session.data?.role, 'metrics');

  const metrics = useMetrics(
    startOfDay(from).toISOString(),
    endOfDay(to).toISOString(),
    canView,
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

  const data = metrics.data;
  const isPending = metrics.isPending;
  const isError = metrics.isError;

  const dayCount =
    Math.floor(
      (endOfDay(to).getTime() - startOfDay(from).getTime()) / DAY,
    ) + 1;

  const daily = data?.nsmByDay.map((point) => point.value) ?? [];
  const chart = daily.length ? daily : new Array(Math.max(2, dayCount)).fill(0);

  const teacherBars = data
    ? data.teacherStats.map((teacher) => teacher.sessions).sort((a, b) => b - a)
    : [];

  const hasRange = (data?.nsmByDay.length ?? 0) > 1;

  const axisStart = hasRange
    ? parseDay(data!.nsmByDay[0].date)
    : startOfDay(from);
  const axisEnd = hasRange
    ? parseDay(data!.nsmByDay[data!.nsmByDay.length - 1].date)
    : endOfDay(to);

  const courseStats = data?.courseStats ?? [];
  const courseOne =
    courseStats.find((stats) => stats.courseCn === 'k1') ?? courseStats[0];
  const courseTwo =
    courseStats.find((stats) => stats.courseCn === 'k2') ??
    courseStats.find((stats) => stats !== courseOne);

  return (
    <div className={classes.wrapper}>
      <title>Метрики - SoftTrack</title>

      <div className={classes.head}>
        <Typography variant="h2">Метрики</Typography>

        {canView && (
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
        )}
      </div>

      {!canView && !session.isPending && (
        <Typography className={classes.state}>
          Метрики доступны администратору и методисту.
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

      {canView && !isPending && !isError && data && (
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
                    {number.format(data.nsm)}
                  </div>

                  <span className={classes.nsmCaption}>
                    отметок на студента
                  </span>
                </div>

                <span className={classes.badge}>1–2 курс</span>
              </div>

              <Area data={chart} />

              <div className={classes.areaAxis}>
                <span>{dateFormat.format(axisStart)}</span>
                <span>{dateFormat.format(axisEnd)}</span>
              </div>
            </article>

            {courseOne && <CourseCard stats={courseOne} />}
            {courseTwo && <CourseCard stats={courseTwo} />}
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
                {percent(data.activeTeachersPercent)}
              </span>

              <div className={classes.progress}>
                <span style={{ width: `${data.activeTeachersPercent}%` }} />
              </div>

              <span className={classes.cardHint}>
                {data.activeTeachersCount} из {data.totalTeachersCount}{' '}
                {plural(data.totalTeachersCount, [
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
                {number.format(data.sessionsPerTeacher)}
              </span>

              <Bars data={teacherBars} />

              <span className={classes.cardHint}>
                {data.totalSessions} {plural(data.totalSessions, [
                  'сессия',
                  'сессии',
                  'сессий',
                ])}
              </span>
            </article>

            <article
              className={clsx(classes.card, classes.cardSolo)}
              title="Отметки студентов / сессии с отметками"
            >
              <span className={classes.cardLabel}>Отметок за сессию</span>

              <span className={classes.cardValue}>
                {number.format(data.recordsPerSession)}
              </span>

              <span className={classes.cardHint}>
                {data.totalRecords} {plural(data.totalRecords, [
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
