import classes from './metrics-page.module.css';
import clsx from 'clsx';
import { useMemo } from 'react';
import { Typography } from '@/shared/ui/typography/typography';
import { useUsers } from '@/entities/user';
import { computeMetrics, useMetricsRecords } from '@/entities/metrics';

const number = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

interface MetricCardProps {
  label: string;
  value?: string;
  hint?: string;
  formula?: string;
  missing?: string;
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
          <Typography className={classes.cardMissingText}>{missing}</Typography>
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
  const users = useUsers();
  const records = useMetricsRecords(users.data);

  const metrics = useMemo(
    () =>
      users.data ? computeMetrics(users.data, records.data ?? []) : null,
    [users.data, records.data],
  );

  const isPending =
    users.isPending ||
    (!!users.data?.length && records.isPending);
  const isError = users.isError || records.isError;

  return (
    <div className={classes.wrapper}>
      <title>Метрики - SoftTrack</title>

      <Typography variant="h2" className={classes.title}>
        Метрики
      </Typography>

      <Typography className={classes.subtitle}>
        Период: последние 14 дней для NSM и 7 дней для недельных метрик.
        Источник — отметки на доске оценивания.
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
              <span className={classes.nsmLabel}>NSM · две недели</span>

              <div className={classes.nsmValue}>{number.format(metrics.nsm)}</div>

              <Typography className={classes.nsmTitle}>
                Среднее количество отметок на одного участника
              </Typography>

              <Typography className={classes.nsmFormula}>
                активные × частота × глубина / участников ={' '}
                {metrics.activeTwoWeeks} × {number.format(metrics.frequency)} ×{' '}
                {number.format(metrics.depthTwoWeeks)} / {metrics.participants}
              </Typography>
            </div>

            <div className={classes.nsmBreakdown}>
              <div className={classes.breakdownItem}>
                <span className={classes.breakdownLabel}>
                  Активные за 2 недели
                </span>
                <span className={classes.breakdownValue}>
                  {metrics.activeTwoWeeks}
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
                  {number.format(metrics.depthTwoWeeks)}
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
              missing="Бэкенд не отдаёт роль пользователя и автора отметки, поэтому выделить преподавателей нельзя."
            />

            <MetricCard
              label="Частота — сессий на активного преподавателя (неделя)"
              missing="Нужен автор записи: сейчас отметка не хранит, какой преподаватель её поставил."
            />

            <MetricCard
              label="Глубина — отметок за сессию (неделя)"
              value={number.format(metrics.depthWeek)}
              hint={`${metrics.marksWeek} отметок на ${metrics.sessionsWeek} сессий`}
              formula="отметки за неделю / сессии за неделю"
            />

            <MetricCard
              label="Возвращение преподавателей на 4-й неделе"
              missing="Нет когорт и даты старта: бэкенд не хранит принадлежность преподавателя к исходной когорте."
            />

            <MetricCard
              label="Доля отмеченных участников (неделя)"
              value={`${number.format(metrics.markedShare)}%`}
              hint={`${metrics.activeWeek} из ${metrics.participants} участников`}
              formula="участники с отметками / все участники × 100%"
            />

            <MetricCard
              label="Сессии с отметками (неделя)"
              value={number.format(metrics.sessionsWeek)}
              hint={`${metrics.marksWeek} отметок за неделю`}
              formula="уникальные доски, где ставили отметки"
            />
          </div>

          <section className={classes.tableSection}>
            <Typography variant="h3" className={classes.tableTitle}>
              Использование по участникам
            </Typography>

            <Typography className={classes.tableNote}>
              В среднем за неделю по последним двум неделям. Курс (1–2) не
              выделяется: бэкенд не хранит курс участника. Колонка наборов
              поведений пустая — нет автора и даты создания набора.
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
                        <td>{number.format(row.sessionsTwoWeeks / 2)}</td>
                        <td>{number.format(row.marksTwoWeeks / 2)}</td>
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

          <section className={classes.gaps}>
            <Typography variant="h3" className={classes.gapsTitle}>
              Чего не хватает на бэкенде
            </Typography>

            <ul className={classes.gapsList}>
              <li>
                <b>Роль пользователя</b> (студент / преподаватель) в{' '}
                <code>/groups/:id/users</code> — без неё не выделить
                преподавателей и студентов курса.
              </li>
              <li>
                <b>Автор отметки</b> (<code>creatorId</code>) в{' '}
                <code>/records/by-receiver/:id</code> — для ширины, частоты на
                преподавателя и таблицы по преподавателям.
              </li>
              <li>
                <b>Сущность доски (сессии)</b> с id, автором и датой — сейчас
                сессия восстанавливается по полю <code>title</code>, которое
                пишет сам фронт.
              </li>
              <li>
                <b>Курс и когорта</b> (1–2 курс, дата старта) — для NSM по 1–2
                курсу, доли отмеченных и возврата на 4-й неделе.
              </li>
              <li>
                <b>Автор и дата создания набора поведений</b> — для
                «наборов в неделю».
              </li>
              <li>
                <b>Серверные агрегаты метрик</b> — иначе фронт делает отдельный
                запрос по каждому участнику.
              </li>
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
