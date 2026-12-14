import type { User } from '@/entities/user';
import type { MetricsRecord, MetricsSummary } from './types';

const DAY = 24 * 60 * 60 * 1000;

const STUDENT_ROLE = 'студент';

const isMark = (record: MetricsRecord) => !(record.comment ?? '').trim();

const sessionOf = (record: MetricsRecord) => record.title || String(record.id);

const academicYear = (date: Date) =>
  date.getMonth() >= 8 ? date.getFullYear() : date.getFullYear() - 1;

export const courseOf = (user: User, now: Date) => {
  const match = /^i(\d{2})s/.exec(user.id);

  if (!match) return null;

  const admissionYear = 2000 + Number(match[1]);

  return academicYear(now) - admissionYear + 1;
};

export function computeMetrics(
  users: User[],
  records: MetricsRecord[],
  from: number,
  to: number,
  now = new Date(),
): MetricsSummary {
  const marks = records
    .filter(isMark)
    .filter((record) => {
      const time = new Date(record.createdAt).getTime();
      return time >= from && time <= to;
    });

  const teachers = users.filter((user) => user.role !== STUDENT_ROLE);
  const students = users.filter((user) => user.role === STUDENT_ROLE);

  const juniorStudents = students.filter((user) => {
    const course = courseOf(user, now);
    return course === 1 || course === 2;
  });

  const courseFallback = juniorStudents.length === 0;
  const scopeStudents = courseFallback ? students : juniorStudents;

  const teacherIds = new Set(teachers.map((user) => user.id));
  const scopeIds = new Set(scopeStudents.map((user) => user.id));

  const teacherMarks = marks.filter(
    (record) => record.creatorId && teacherIds.has(record.creatorId),
  );

  const sessionCounts = new Map<string, number>();

  marks.forEach((record) => {
    const session = sessionOf(record);
    sessionCounts.set(session, (sessionCounts.get(session) ?? 0) + 1);
  });

  const sessions = sessionCounts.size;
  const activeTeachers = new Set(
    teacherMarks.map((record) => record.creatorId as string),
  );

  const scopeMarks = marks.filter((record) => scopeIds.has(record.userId));

  const courseStats = (course: number) => {
    const list = students.filter((user) => courseOf(user, now) === course);
    const ids = new Set(list.map((user) => user.id));
    const active = new Set(
      marks
        .filter((record) => ids.has(record.userId))
        .map((record) => record.userId),
    );

    return {
      students: list.length,
      active: active.size,
      coverage: list.length ? (active.size / list.length) * 100 : 0,
    };
  };

  const dayCount = Math.max(1, Math.floor((to - from) / DAY) + 1);
  const daily = new Array<number>(dayCount).fill(0);

  marks.forEach((record) => {
    const index = Math.floor(
      (new Date(record.createdAt).getTime() - from) / DAY,
    );

    if (index >= 0 && index < dayCount) daily[index] += 1;
  });

  const teacherBars = teachers
    .map(
      (user) =>
        new Set(
          teacherMarks
            .filter((record) => record.creatorId === user.id)
            .map(sessionOf),
        ).size,
    )
    .sort((a, b) => b - a);

  const sessionBars = [...sessionCounts.values()].sort((a, b) => b - a);

  return {
    teachers: teachers.length,
    activeTeachers: activeTeachers.size,
    width: teachers.length
      ? (activeTeachers.size / teachers.length) * 100
      : 0,
    sessions,
    frequency: activeTeachers.size ? sessions / activeTeachers.size : 0,
    depth: sessions ? scopeMarks.length / sessions : 0,
    students: scopeStudents.length,
    courseOne: courseStats(1),
    courseTwo: courseStats(2),
    marks: scopeMarks.length,
    nsm: scopeStudents.length ? scopeMarks.length / scopeStudents.length : 0,
    courseFallback,
    daily,
    teacherBars,
    sessionBars,
  };
}
