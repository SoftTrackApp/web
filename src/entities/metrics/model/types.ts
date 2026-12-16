export interface NsmPoint {
  date: string;
  value: number;
}

export interface CourseStats {
  courseCn: string;
  markedStudents: number;
  totalStudents: number;
  markedPercent: number;
}

export interface TeacherStats {
  teacherId: string;
  fName: string;
  lName: string;
  sessions: number;
  sessionsPerWeek: number;
  records: number;
  recordsPerWeek: number;
  behaviorSets: number;
}

export interface MetricsDashboard {
  nsm: number;
  nsmByDay: NsmPoint[];
  courseStats: CourseStats[];
  activeTeachersPercent: number;
  activeTeachersCount: number;
  totalTeachersCount: number;
  sessionsPerTeacher: number;
  totalSessions: number;
  recordsPerSession: number;
  totalRecords: number;
  teacherStats: TeacherStats[];
}
