import apiClient from './client';
import type {
  MontirTask,
  ProcessType,
  ScheduleTaskDto,
  UnscheduleTaskDto,
  UpdateTaskStatusDto,
  UpdateTaskDto,
} from '@/types';

export const tasksApi = {
  // Get all tasks
  getAll: async (): Promise<MontirTask[]> => {
    const response = await apiClient.get<MontirTask[]>('/api/tasks');
    return response.data;
  },

  // Get task queue by process type
  getQueue: async (processType: ProcessType): Promise<MontirTask[]> => {
    const response = await apiClient.get<MontirTask[]>('/api/tasks/queue', {
      params: { processType },
    });
    return response.data;
  },

  // Get timeline tasks by process type
  getTimeline: async (processType: ProcessType): Promise<MontirTask[]> => {
    const response = await apiClient.get<MontirTask[]>('/api/tasks/timeline', {
      params: { processType },
    });
    return response.data;
  },

  // Get task by ID
  getById: async (id: string): Promise<MontirTask> => {
    const response = await apiClient.get<MontirTask>(`/api/tasks/${id}`);
    return response.data;
  },

  // Schedule task
  scheduleTask: async (id: string, data: ScheduleTaskDto): Promise<MontirTask> => {
    const response = await apiClient.post<MontirTask>(`/api/tasks/${id}/schedule`, data);
    return response.data;
  },

  // Unschedule task
  unscheduleTask: async (id: string, data?: UnscheduleTaskDto): Promise<MontirTask> => {
    const response = await apiClient.post<MontirTask>(`/api/tasks/${id}/unschedule`, data || {});
    return response.data;
  },

  // Update task status
  updateStatus: async (id: string, data: UpdateTaskStatusDto): Promise<MontirTask> => {
    const response = await apiClient.patch<MontirTask>(`/api/tasks/${id}/status`, data);
    return response.data;
  },

  // Update task
  update: async (id: string, data: UpdateTaskDto): Promise<MontirTask> => {
    const response = await apiClient.patch<MontirTask>(`/api/tasks/${id}`, data);
    return response.data;
  },

  // Delete task
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/tasks/${id}`);
  },
};
