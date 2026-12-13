import type { User } from '@/entities/user';
import type {
  MetricsRecord,
  MetricsSummary,
  ParticipantMetrics,
} from './types';

const DAY = 24 * 60 * 60 * 1000;

const isMark = (record: MetricsRecord) => !(record.comment ?? '').trim();

const countSessions = (records: MetricsRecord[]) =>
  new Set(records.map((record) => record.title)).size;

const countActive = (records: MetricsRecord[]) =>
  new Set(records.map((record) => record.userId)).size;

export function computeMetrics(
  users: User[],
  records: MetricsRecord[],
  from: number,
  to: number,
): MetricsSummary {
  const days = Math.max(1, Math.ceil((to - from) / DAY));
  const weeks = days / 7;

  const marks = records
    .filter(isMark)
    .filter((record) => {
      const time = new Date(record.createdAt).getTime();
      return time >= from && time <= to;
    });

  const sessions = countSessions(marks);
  const active = countActive(marks);
  const participants = users.length;

  const rows: ParticipantMetrics[] = users
    .map((user) => {
      const own = marks.filter((record) => record.userId === user.id);

      return {
        id: user.id,
        name: `${user.fName} ${user.lName}`.trim(),
        marks: own.length,
        sessions: countSessions(own),
        marksPerWeek: own.length / weeks,
        sessionsPerWeek: countSessions(own) / weeks,
      };
    })
    .sort(
      (a, b) => b.marks - a.marks || a.name.localeCompare(b.name, 'ru'),
    );

  return {
    participants,
    active,
    marks: marks.length,
    sessions,
    nsm: participants ? marks.length / participants : 0,
    frequency: active ? sessions / active : 0,
    depth: sessions ? marks.length / sessions : 0,
    markedShare: participants ? (active / participants) * 100 : 0,
    weeks,
    rows,
  };
}
