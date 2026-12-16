import type { Role } from './types';

export type Permission =
  | 'profile'
  | 'groups'
  | 'skills'
  | 'evaluate'
  | 'selfDashboard'
  | 'allDashboards'
  | 'metrics';

const permissions: Record<Role, Permission[]> = {
  администратор: [
    'profile',
    'groups',
    'skills',
    'evaluate',
    'selfDashboard',
    'allDashboards',
    'metrics',
  ],
  методист: [
    'skills',
    'evaluate',
    'selfDashboard',
    'allDashboards',
    'metrics',
  ],
  аудитор: ['evaluate', 'selfDashboard'],
  студент: ['selfDashboard'],
};

export const can = (role: Role | undefined, permission: Permission) =>
  Boolean(role) && permissions[role as Role].includes(permission);
