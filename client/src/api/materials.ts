import apiClient from './client';
import type { Material, CreateMaterialDto, UpdateMaterialDto } from '@/types';

export const materialsApi = {
  // Get all materials
  getAll: async (): Promise<Material[]> => {
    const response = await apiClient.get<Material[]>('/api/materials');
    return response.data;
  },

  // Get material by ID
  getById: async (id: string): Promise<Material> => {
    const response = await apiClient.get<Material>(`/api/materials/${id}`);
    return response.data;
  },

  // Create material
  create: async (data: CreateMaterialDto): Promise<Material> => {
    const response = await apiClient.post<Material>('/api/materials', data);
    return response.data;
  },

  // Update material
  update: async (id: string, data: UpdateMaterialDto): Promise<Material> => {
    const response = await apiClient.patch<Material>(`/api/materials/${id}`, data);
    return response.data;
  },

  // Delete material
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/materials/${id}`);
  },
};
