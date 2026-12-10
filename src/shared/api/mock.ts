import { AxiosError, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

let loggedIn = true;

const reply = <T>(
  config: InternalAxiosRequestConfig,
  data: T,
  status = 200,
): AxiosResponse<T> => ({
  config,
  data,
  status,
  statusText: 'OK',
  headers: {},
});

const session = {
  id: '1',
  firstName: 'Кирилл',
  lastName: 'Сиухин',
  role: 'администратор',
};

const students = [
  { id: '2', fName: 'Анна', lName: 'Смирнова' },
  { id: '3', fName: 'Мария', lName: 'Волкова' },
  { id: '4', fName: 'Алексей', lName: 'Морозов' },
  { id: '5', fName: 'Елена', lName: 'Новикова' },
  { id: '6', fName: 'Сергей', lName: 'Лебедев' },
];

const academicGroups = [
  { name: 'ИТ25-11', description: 'Академическая группа' },
  { name: 'ИТ25-12', description: 'Академическая группа' },
  { name: 'ИТ25-13', description: 'Академическая группа' },
  { name: 'ИТ25-14', description: 'Академическая группа' },
];

const otherGroups = [
  { name: 'Первая подгруппа', description: 'Подгруппа' },
  { name: 'Вторая подгруппа', description: 'Подгруппа' },
];

const softskills = [
  { id: 1, name: 'Коммуникация', totalCount: 14 },
  { id: 2, name: 'Работа в команде', totalCount: 9 },
  { id: 3, name: 'Критическое мышление', totalCount: 6 },
  { id: 4, name: 'Управление временем', totalCount: 4 },
];

const behaviors = [
  { id: 1, name: 'Активное слушание', count: 5 },
  { id: 2, name: 'Обратная связь', count: 3 },
  { id: 3, name: 'Аргументация', count: 2 },
];

const records = [
  {
    id: 1,
    title: 'Поток 1',
    behaviorId: 1,
    comment: 'Внимательно слушал и задавал уточняющие вопросы',
    createdAt: '2026-11-28T10:15:00',
  },
  {
    id: 2,
    title: 'Поток 1',
    behaviorId: 2,
    comment: 'Дал развёрнутую обратную связь однокурснику',
    createdAt: '2026-12-02T12:40:00',
  },
  {
    id: 3,
    title: 'Поток 1',
    behaviorId: 1,
    comment: 'Помог сформулировать вывод по задаче',
    createdAt: '2026-12-05T09:05:00',
  },
];

export const mockAdapter: AxiosAdapter = (config) => {
  const method = (config.method ?? 'get').toLowerCase();
  const url = config.url ?? '';

  const ok = (data: unknown, status = 200) =>
    Promise.resolve(reply(config, data, status));

  if (url === '/session') {
    if (method === 'get') return ok(loggedIn ? session : null);
    if (method === 'post') {
      loggedIn = true;
      return ok(null, 201);
    }
    if (method === 'delete') {
      loggedIn = false;
      return ok(null, 204);
    }
  }

  if (url === '/groups/academic') return ok(academicGroups);
  if (url === '/groups/other') return ok(otherGroups);
  if (url === '/groups/intersection') return ok(students);

  if (url === '/users/students') return ok(students);

  if (url === '/statistics/softskills') return ok(softskills);
  if (url === '/statistics/behaviors') return ok(behaviors);

  if (url.startsWith('/records/by-receiver')) return ok({ content: records });

  if (url === '/records' && method === 'post') return ok(null, 201);

  const notFound = reply(config, { message: 'Not found' }, 404);

  return Promise.reject(
    new AxiosError(
      'Request failed with status code 404',
      'ERR_BAD_REQUEST',
      config,
      null,
      notFound,
    ),
  );
};
