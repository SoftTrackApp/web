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

const groups = [
  { id: 1, name: 'ИТ25-11' },
  { id: 2, name: 'ИТ25-12' },
  { id: 3, name: 'ИТ25-13' },
  { id: 4, name: 'ИТ25-14' },
];

const groupUsers: Record<number, typeof students> = {
  1: students.slice(0, 4),
  2: students.slice(1, 5),
  3: students,
  4: students.slice(2, 4),
};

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

const behaviorCatalog = [
  { id: 1, name: 'Предлагает новые идеи' },
  { id: 2, name: 'Помогает сокомандникам' },
  { id: 3, name: 'Выводит на дискуссию' },
  { id: 4, name: 'Положительно воспринимает критику' },
  { id: 5, name: 'Дает обратную связь' },
  { id: 6, name: 'Адаптирует стиль общения под аудиторию' },
  { id: 7, name: 'Структурирует мысли' },
  { id: 8, name: 'Уточняет требования к задаче' },
  { id: 9, name: 'Предлагает альтернативные решения' },
  { id: 10, name: 'Задает вопросы' },
  { id: 11, name: 'Активно слушает' },
  { id: 12, name: 'Возвращается к теме дискуссии' },
  { id: 13, name: 'Анализирует информацию' },
];

const behaviorSetDraft = [
  {
    id: 1,
    name: 'Проектная деятельность "Решение кейсов"',
    behaviorIds: [1, 8, 6, 7, 10, 12, 13, 9],
  },
  {
    id: 2,
    name: 'Философия/Литература',
    behaviorIds: [3, 4, 5, 7, 6, 11, 12],
  },
  {
    id: 3,
    name: 'Инженерное мышление',
    behaviorIds: [1, 2, 8, 9, 13],
  },
];

const behaviorSets = behaviorSetDraft.map((set) => ({
  id: set.id,
  name: set.name,
  behaviors: set.behaviorIds.map((id) => behaviorCatalog.find((b) => b.id === id)),
}));

let records: Array<{
  id: number;
  receiverId: string;
  title: string;
  behaviorId: number;
  comment: string;
  createdAt: string;
}> = [
  {
    id: 1,
    receiverId: '2',
    title: 'Поток 1',
    behaviorId: 1,
    comment: 'Аргументировал свою позицию',
    createdAt: '2026-12-05T09:05:00',
  },
  {
    id: 2,
    receiverId: '2',
    title: 'Поток 1',
    behaviorId: 7,
    comment: 'Применял навыки критического мышления',
    createdAt: '2026-12-05T09:10:00',
  },
  {
    id: 3,
    receiverId: '2',
    title: 'Поток 1',
    behaviorId: 8,
    comment: 'Задавал уточняющие вопросы',
    createdAt: '2026-12-05T09:15:00',
  },
  {
    id: 4,
    receiverId: '3',
    title: 'Поток 1',
    behaviorId: 11,
    comment: 'Внимательно слушал и задавал вопросы',
    createdAt: '2026-12-06T11:00:00',
  },
];

let nextRecordId = 5;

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

  if (url === '/groups') return ok(groups);

  const groupUsersMatch = url.match(/^\/groups\/(\d+)\/users$/);
  if (groupUsersMatch) {
    return ok(groupUsers[Number(groupUsersMatch[1])] ?? students);
  }

  if (url === '/users/students') return ok(students);

  if (url === '/behavior-sets') return ok(behaviorSets);

  if (url === '/statistics/softskills') return ok(softskills);
  if (url === '/statistics/behaviors') return ok(behaviors);

  const receiverMatch = url.match(/^\/records\/by-receiver\/([^/]+)(\/mine)?$/);
  if (receiverMatch) {
    const receiverId = decodeURIComponent(receiverMatch[1]);
    return ok({ content: records.filter((r) => r.receiverId === receiverId) });
  }

  if (url === '/records' && method === 'post') {
    const data = JSON.parse(config.data as string);

    records = [
      {
        id: nextRecordId++,
        receiverId: data.receiverId,
        title: data.title,
        behaviorId: data.behaviorId,
        comment: data.comment ?? '',
        createdAt: new Date().toISOString(),
      },
      ...records,
    ];

    return ok(null, 201);
  }

  const deleteRecordMatch = url.match(/^\/records\/(\d+)$/);
  if (deleteRecordMatch && method === 'delete') {
    records = records.filter((r) => r.id !== Number(deleteRecordMatch[1]));
    return ok(null, 204);
  }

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
