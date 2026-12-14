export type ParticipantRole =
  | 'администратор'
  | 'преподаватель'
  | 'ученик'
  | 'методист';

export interface Participant {
  id: number;
  firstName: string;
  lastName: string;
  login: string;
  role: ParticipantRole;
  groups: string[];
}
