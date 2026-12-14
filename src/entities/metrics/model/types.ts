import type { IRecord } from '@/entities/record';

export interface MetricsRecord extends IRecord {
  userId: string;
}

export interface CourseStats {
  students: number;
  active: number;
  coverage: number;
}

export interface MetricsSummary {
  teachers: number;
  activeTeachers: number;
  width: number;
  sessions: number;
  frequency: number;
  depth: number;
  students: number;
  courseOne: CourseStats;
  courseTwo: CourseStats;
  marks: number;
  nsm: number;
  courseFallback: boolean;
  daily: number[];
  teacherBars: number[];
  sessionBars: number[];
}
