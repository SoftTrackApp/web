import { useQuery } from '@tanstack/react-query';
import type { Participant } from './types';

const mockParticipants: Participant[] = [
  {
    id: 1,
    firstName: 'Иван',
    lastName: 'Иванов',
    login: 'i25s0001',
    role: 'администратор',
    groups: ['ИТ25-11'],
  },
  {
    id: 2,
    firstName: 'Пётр',
    lastName: 'Петров',
    login: 'i25s0002',
    role: 'преподаватель',
    groups: ['ИТ25-12'],
  },
  {
    id: 3,
    firstName: 'Анна',
    lastName: 'Смирнова',
    login: 'i25s0003',
    role: 'ученик',
    groups: ['ИТ25-13'],
  },
  {
    id: 4,
    firstName: 'Ольга',
    lastName: 'Кузнецова',
    login: 'i25s0004',
    role: 'методист',
    groups: ['ИТ25-14'],
  },
  {
    id: 5,
    firstName: 'Дмитрий',
    lastName: 'Соколов',
    login: 'i25s0005',
    role: 'преподаватель',
    groups: ['ИТ25-11'],
  },
  {
    id: 6,
    firstName: 'Мария',
    lastName: 'Волкова',
    login: 'i25s0006',
    role: 'ученик',
    groups: ['ИТ25-12'],
  },
  {
    id: 7,
    firstName: 'Алексей',
    lastName: 'Морозов',
    login: 'i25s0007',
    role: 'ученик',
    groups: ['ИТ25-13'],
  },
  {
    id: 8,
    firstName: 'Елена',
    lastName: 'Новикова',
    login: 'i25s0008',
    role: 'ученик',
    groups: ['ИТ25-14'],
  },
  {
    id: 9,
    firstName: 'Сергей',
    lastName: 'Лебедев',
    login: 'i25s0009',
    role: 'ученик',
    groups: ['ИТ25-11'],
  },
];

const mockGroups = ['ИТ25-11', 'ИТ25-12', 'ИТ25-13', 'ИТ25-14'];

export function useParticipants() {
  return useQuery({
    queryKey: ['participants'],
    queryFn: () => mockParticipants,
  });
}

export function useGroupOptions() {
  return useQuery({
    queryKey: ['groupOptions'],
    queryFn: () => mockGroups,
  });
}
