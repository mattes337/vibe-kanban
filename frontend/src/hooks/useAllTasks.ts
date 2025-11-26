import { useEffect, useState, useMemo } from 'react';
import { tasksApi } from '@/lib/api';
import type {
  SharedTask,
  TaskStatus,
  TaskWithAttemptStatus,
} from 'shared/types';

export type SharedTaskRecord = Omit<
  SharedTask,
  'version' | 'last_event_seq'
> & {
  version: number;
  last_event_seq: number | null;
  created_at: string | Date;
  updated_at: string | Date;
  assignee_first_name?: string | null;
  assignee_last_name?: string | null;
  assignee_username?: string | null;
};

export interface UseAllTasksResult {
  tasks: TaskWithAttemptStatus[];
  tasksById: Record<string, TaskWithAttemptStatus>;
  tasksByStatus: Record<TaskStatus, TaskWithAttemptStatus[]>;
  sharedTasksById: Record<string, SharedTaskRecord>;
  sharedOnlyByStatus: Record<TaskStatus, SharedTaskRecord[]>;
  isLoading: boolean;
  isConnected: boolean;
  error: string | null;
}

export const useAllTasks = (): UseAllTasksResult => {
  const [tasks, setTasks] = useState<TaskWithAttemptStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const allTasks = await tasksApi.getAll();
        setTasks(allTasks);
      } catch (err) {
        setError('Failed to load tasks');
      } finally {
        setIsLoading(false);
      }
    };

    void fetchTasks();
  }, []);

  const { tasksById, tasksByStatus } = useMemo(() => {
    const byId: Record<string, TaskWithAttemptStatus> = {};
    const byStatus: Record<TaskStatus, TaskWithAttemptStatus[]> = {
      todo: [],
      inprogress: [],
      inreview: [],
      done: [],
      cancelled: [],
    };

    tasks.forEach((task) => {
      byId[task.id] = task;
      byStatus[task.status]?.push(task);
    });

    return { tasksById: byId, tasksByStatus: byStatus };
  }, [tasks]);

  // TODO: Implement shared tasks logic
  const sharedTasksById: Record<string, SharedTaskRecord> = {};
  const sharedOnlyByStatus: Record<TaskStatus, SharedTaskRecord[]> = {
    todo: [],
    inprogress: [],
    inreview: [],
    done: [],
    cancelled: [],
  };

  return {
    tasks,
    tasksById,
    tasksByStatus,
    sharedTasksById,
    sharedOnlyByStatus,
    isLoading,
    isConnected: !error,
    error,
  };
};
