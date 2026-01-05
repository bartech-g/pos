import apiClient from './client';
import type { Montir, CreateMontirDto, UpdateMontirDto } from '@/types';

export const montirsApi = {
  // Get all montirs
  getAll: async (): Promise<Montir[]> => {
    const response = await apiClient.get<Montir[]>('/api/montirs');
    return response.data;
  },

  // Get montir by ID
  getById: async (id: string): Promise<Montir> => {
    const response = await apiClient.get<Montir>(`/api/montirs/${id}`);
    return response.data;
  },

  // Create montir
  create: async (data: CreateMontirDto): Promise<Montir> => {
    const response = await apiClient.post<Montir>('/api/montirs', data);
    return response.data;
  },

  // Update montir
  update: async (id: string, data: UpdateMontirDto): Promise<Montir> => {
    const response = await apiClient.patch<Montir>(`/api/montirs/${id}`, data);
    return response.data;
  },

  // Delete montir
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/montirs/${id}`);
  },
};
