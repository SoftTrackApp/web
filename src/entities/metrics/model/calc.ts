import type { User } from '@/entities/user';
import type {
  MetricsRecord,
  MetricsSummary,
  ParticipantMetrics,
} from './types';

const DAY = 24 * 60 * 60 * 1000;
const WEEK = 7 * DAY;
const TWO_WEEKS = 14 * DAY;

const isMark = (record: MetricsRecord) => !(record.comment ?? '').trim();

const isFresh = (record: MetricsRecord, period: number, now: number) =>
  now - new Date(record.createdAt).getTime() <= period;

const countSessions = (records: MetricsRecord[]) =>
  new Set(records.map((record) => record.title)).size;

const countActive = (records: MetricsRecord[]) =>
  new Set(records.map((record) => record.userId)).size;

export function computeMetrics(
  users: User[],
  records: MetricsRecord[],
  now = Date.now(),
): MetricsSummary {
  const marks = records.filter(isMark);
  const marksWeek = marks.filter((record) => isFresh(record, WEEK, now));
  const marksTwoWeeks = marks.filter((record) =>
    isFresh(record, TWO_WEEKS, now),
  );

  const sessionsWeek = countSessions(marksWeek);
  const sessionsTwoWeeks = countSessions(marksTwoWeeks);
  const activeWeek = countActive(marksWeek);
  const activeTwoWeeks = countActive(marksTwoWeeks);
  const participants = users.length;

  const rows: ParticipantMetrics[] = users
    .map((user) => {
      const ownWeek = marksWeek.filter((record) => record.userId === user.id);
      const ownTwoWeeks = marksTwoWeeks.filter(
        (record) => record.userId === user.id,
      );

      return {
        id: user.id,
        name: `${user.fName} ${user.lName}`.trim(),
        marksWeek: ownWeek.length,
        marksTwoWeeks: ownTwoWeeks.length,
        sessionsWeek: countSessions(ownWeek),
        sessionsTwoWeeks: countSessions(ownTwoWeeks),
      };
    })
    .sort(
      (a, b) =>
        b.marksTwoWeeks - a.marksTwoWeeks || a.name.localeCompare(b.name, 'ru'),
    );

  return {
    participants,
    activeWeek,
    activeTwoWeeks,
    marksWeek: marksWeek.length,
    marksTwoWeeks: marksTwoWeeks.length,
    sessionsWeek,
    sessionsTwoWeeks,
    nsm: participants ? marksTwoWeeks.length / participants : 0,
    frequency: activeTwoWeeks ? sessionsTwoWeeks / activeTwoWeeks : 0,
    depthWeek: sessionsWeek ? marksWeek.length / sessionsWeek : 0,
    depthTwoWeeks: sessionsTwoWeeks
      ? marksTwoWeeks.length / sessionsTwoWeeks
      : 0,
    markedShare: participants ? (activeWeek / participants) * 100 : 0,
    rows,
  };
}
