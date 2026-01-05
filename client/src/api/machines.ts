import apiClient from './client';
import type {
  Machine,
  CreateMachineDto,
  UpdateMachineDto,
  AddMachineMaterialDto,
  AddWorkingHoursDto,
  UpdateCurrentScheduleDto,
  AddMaintenanceDto,
} from '@/types';

export const machinesApi = {
  // Get all machines
  getAll: async (): Promise<Machine[]> => {
    const response = await apiClient.get<Machine[]>('/api/machines');
    return response.data;
  },

  // Get machine by ID
  getById: async (id: string): Promise<Machine> => {
    const response = await apiClient.get<Machine>(`/api/machines/${id}`);
    return response.data;
  },

  // Create machine
  create: async (data: CreateMachineDto): Promise<Machine> => {
    const response = await apiClient.post<Machine>('/api/machines', data);
    return response.data;
  },

  // Update machine
  update: async (id: string, data: UpdateMachineDto): Promise<Machine> => {
    const response = await apiClient.patch<Machine>(`/api/machines/${id}`, data);
    return response.data;
  },

  // Delete machine
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/machines/${id}`);
  },

  // Add material to machine
  addMaterial: async (id: string, data: AddMachineMaterialDto): Promise<Machine> => {
    const response = await apiClient.post<Machine>(`/api/machines/${id}/materials`, data);
    return response.data;
  },

  // Add working hours
  addWorkingHours: async (id: string, data: AddWorkingHoursDto): Promise<Machine> => {
    const response = await apiClient.post<Machine>(`/api/machines/${id}/working-hours`, data);
    return response.data;
  },

  // Update current schedule
  updateCurrentSchedule: async (id: string, data: UpdateCurrentScheduleDto): Promise<Machine> => {
    const response = await apiClient.put<Machine>(`/api/machines/${id}/current-schedule`, data);
    return response.data;
  },

  // Add maintenance
  addMaintenance: async (id: string, data: AddMaintenanceDto): Promise<Machine> => {
    const response = await apiClient.post<Machine>(`/api/machines/${id}/maintenance`, data);
    return response.data;
  },
};
