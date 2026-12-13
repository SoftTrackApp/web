import type { IRecord } from '@/entities/record';

export interface MetricsRecord extends IRecord {
  userId: string;
}

export interface ParticipantMetrics {
  id: string;
  name: string;
  marks: number;
  sessions: number;
  marksPerWeek: number;
  sessionsPerWeek: number;
}

export interface MetricsSummary {
  participants: number;
  active: number;
  marks: number;
  sessions: number;
  nsm: number;
  frequency: number;
  depth: number;
  markedShare: number;
  weeks: number;
  rows: ParticipantMetrics[];
}
