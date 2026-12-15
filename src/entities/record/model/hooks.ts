import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { RecordApi } from '../api';
import type { RecordCreate, RecordEdit, RecordsResponse } from './types';

interface UseRecordsProps {
  receiverId: string;
  isMine?: boolean;
}

export function useRecords({ receiverId, isMine = false }: UseRecordsProps) {
  return useQuery({
    queryKey: ['records', receiverId, isMine],
    queryFn: () =>
      isMine
        ? RecordApi.fetchMyRecords(receiverId)
        : RecordApi.fetchRecords(receiverId),
    enabled: Boolean(receiverId),
  });
}

export function useUsersMineRecords(receiverIds: string[]) {
  return useQueries({
    queries: receiverIds.map((receiverId) => ({
      queryKey: ['records', receiverId, true],
      queryFn: () => RecordApi.fetchMyRecords(receiverId),
      enabled: Boolean(receiverId),
    })),
    combine: (results) =>
      Object.fromEntries(
        receiverIds.map((id, index) => [
          id,
          (results[index].data as RecordsResponse | undefined)?.content ?? [],
        ]),
      ),
  });
}

export function useCreateRecord(receiverId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Omit<RecordCreate, 'receiverId'>) =>
      RecordApi.createRecord({ ...data, receiverId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records', receiverId] });
    },
  });
}

export function useDeleteRecord(receiverId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => RecordApi.deleteRecord(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records', receiverId] });
    },
  });
}

export function useEditRecord(receiverId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ record, comment, title, sessionId }: RecordEdit) => {
      await RecordApi.createRecord({
        title,
        receiverId,
        behaviorId: record.behaviorId,
        comment,
        sessionId,
      });
      await RecordApi.deleteRecord(record.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records', receiverId] });
    },
  });
}
