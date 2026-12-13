import classes from './metrics-page.module.css';
import clsx from 'clsx';
import { useMemo, useState } from 'react';
import { Typography } from '@/shared/ui/typography/typography';
import { useUsers } from '@/entities/user';
import { computeMetrics, useMetricsRecords } from '@/entities/metrics';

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

const presets = [
  { label: 'Неделя', days: 7 },
  { label: '2 недели', days: 14 },
  { label: '30 дней', days: 30 },
];

interface MetricCardProps {
  label: string;
  value?: string;
  hint?: string;
  formula?: string;
  missing?: boolean;
}

function MetricCard({ label, value, hint, formula, missing }: MetricCardProps) {
  return (
    <article className={clsx(classes.card, missing && classes.cardMissing)}>
      <span className={classes.cardLabel}>{label}</span>

      {missing ? (
        <>
          <span className={clsx(classes.cardValue, classes.cardValueMissing)}>
            —
          </span>
          <Typography className={classes.cardMissingText}>
            Нет данных на бэкенде
          </Typography>
        </>
      ) : (
        <>
          <span className={classes.cardValue}>{value}</span>
          {hint && <Typography className={classes.cardHint}>{hint}</Typography>}
          {formula && (
            <Typography className={classes.cardFormula}>{formula}</Typography>
          )}
        </>
      )}
    </article>
  );
}

export function MetricsPage() {
  const today = toInput(new Date());

  const [from, setFrom] = useState(() =>
    toInput(new Date(Date.now() - 13 * DAY)),
  );
  const [to, setTo] = useState(() => today);
  const [preset, setPreset] = useState<number | null>(14);

  const users = useUsers();
  const records = useMetricsRecords(users.data);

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

  return (
    <div className={classes.wrapper}>
      <title>Метрики - SoftTrack</title>

      <Typography variant="h2" className={classes.title}>
        Метрики
      </Typography>

      <Typography className={classes.subtitle}>
        Метрики считаются по отметкам на доске оценивания за выбранный период.
      </Typography>

      <div className={classes.picker}>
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
          <span className={classes.rangeLabel}>Период</span>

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

      <Typography className={classes.period}>
        {dateFormat.format(startOfDay(from))} —{' '}
        {dateFormat.format(endOfDay(to))}
      </Typography>

      {isPending && (
        <Typography className={classes.state}>Загрузка данных…</Typography>
      )}

      {isError && (
        <Typography className={classes.state}>
          Не удалось загрузить данные. Нужен доступ к записям всех участников
          (роль методиста или администратора).
        </Typography>
      )}

      {!isPending && !isError && metrics && (
        <>
          <section className={classes.nsm}>
            <div className={classes.nsmMain}>
              <span className={classes.nsmLabel}>NSM · выбранный период</span>

              <div className={classes.nsmValue}>
                {number.format(metrics.nsm)}
              </div>

              <Typography className={classes.nsmTitle}>
                Среднее количество отметок на одного участника за период
              </Typography>

              <Typography className={classes.nsmFormula}>
                активные × частота × глубина / участников ={' '}
                {metrics.active} × {number.format(metrics.frequency)} ×{' '}
                {number.format(metrics.depth)} / {metrics.participants}
              </Typography>
            </div>

            <div className={classes.nsmBreakdown}>
              <div className={classes.breakdownItem}>
                <span className={classes.breakdownLabel}>
                  Активные за период
                </span>
                <span className={classes.breakdownValue}>
                  {metrics.active}
                </span>
              </div>

              <div className={classes.breakdownItem}>
                <span className={classes.breakdownLabel}>
                  Частота, сессий на активного
                </span>
                <span className={classes.breakdownValue}>
                  {number.format(metrics.frequency)}
                </span>
              </div>

              <div className={classes.breakdownItem}>
                <span className={classes.breakdownLabel}>
                  Глубина, отметок за сессию
                </span>
                <span className={classes.breakdownValue}>
                  {number.format(metrics.depth)}
                </span>
              </div>

              <div className={classes.breakdownItem}>
                <span className={classes.breakdownLabel}>Участников</span>
                <span className={classes.breakdownValue}>
                  {metrics.participants}
                </span>
              </div>
            </div>
          </section>

          <div className={classes.grid}>
            <MetricCard
              label="Ширина — доля активных преподавателей"
              missing
            />

            <MetricCard
              label="Частота — сессий на активного преподавателя"
              missing
            />

            <MetricCard
              label="Глубина — отметок за сессию"
              value={number.format(metrics.depth)}
              hint={`${metrics.marks} отметок на ${metrics.sessions} сессий`}
              formula="отметки / сессии за период"
            />

            <MetricCard
              label="Возвращение преподавателей на 4-й неделе"
              missing
            />

            <MetricCard
              label="Доля отмеченных участников"
              value={`${number.format(metrics.markedShare)}%`}
              hint={`${metrics.active} из ${metrics.participants} участников`}
              formula="участники с отметками / все участники × 100%"
            />

            <MetricCard
              label="Сессии с отметками"
              value={number.format(metrics.sessions)}
              hint={`${metrics.marks} отметок за период`}
              formula="уникальные доски, где ставили отметки"
            />
          </div>

          <section className={classes.tableSection}>
            <Typography variant="h3" className={classes.tableTitle}>
              Использование по участникам
            </Typography>

            <Typography className={classes.tableNote}>
              Средние в неделю по выбранному периоду. Колонка наборов поведений
              пустая — бэкенд не хранит автора и дату создания набора.
            </Typography>

            <div className={classes.tableWrapper}>
              <table className={classes.table}>
                <thead>
                  <tr>
                    <th>Участник</th>
                    <th>Сессий в неделю</th>
                    <th>Отметок в неделю</th>
                    <th>Наборов поведений в неделю</th>
                  </tr>
                </thead>

                <tbody>
                  {metrics.rows.length ? (
                    metrics.rows.map((row) => (
                      <tr key={row.id}>
                        <td>{row.name}</td>
                        <td>{number.format(row.sessionsPerWeek)}</td>
                        <td>{number.format(row.marksPerWeek)}</td>
                        <td className={classes.emptyCell}>—</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className={classes.emptyCell}>
                        Участников пока нет
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
