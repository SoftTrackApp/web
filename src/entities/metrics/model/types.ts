import type { IRecord } from '@/entities/record';

export interface MetricsRecord extends IRecord {
  userId: string;
}

export interface ParticipantMetrics {
  id: string;
  name: string;
  marksWeek: number;
  marksTwoWeeks: number;
  sessionsWeek: number;
  sessionsTwoWeeks: number;
}

export interface MetricsSummary {
  participants: number;
  activeWeek: number;
  activeTwoWeeks: number;
  marksWeek: number;
  marksTwoWeeks: number;
  sessionsWeek: number;
  sessionsTwoWeeks: number;
  nsm: number;
  frequency: number;
  depthWeek: number;
  depthTwoWeeks: number;
  markedShare: number;
  rows: ParticipantMetrics[];
}
