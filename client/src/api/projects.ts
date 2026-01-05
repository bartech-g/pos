import apiClient from './client';
import type {
  Project,
  ProductionSheet,
  Customer,
  CreateProjectDto,
  UpdateProjectDto,
  CreateProductionSheetDto,
  CreateCustomerDto,
} from '@/types';

export const projectsApi = {
  // Get all projects
  getAll: async (): Promise<Project[]> => {
    const response = await apiClient.get<Project[]>('/api/projects');
    return response.data;
  },

  // Get project by ID
  getById: async (id: string): Promise<Project> => {
    const response = await apiClient.get<Project>(`/api/projects/${id}`);
    return response.data;
  },

  // Create project
  create: async (data: CreateProjectDto): Promise<Project> => {
    const response = await apiClient.post<Project>('/api/projects', data);
    return response.data;
  },

  // Update project
  update: async (id: string, data: UpdateProjectDto): Promise<Project> => {
    const response = await apiClient.patch<Project>(`/api/projects/${id}`, data);
    return response.data;
  },

  // Delete project
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/projects/${id}`);
  },

  // Get production sheets for a project
  getProductionSheets: async (projectId: string): Promise<ProductionSheet[]> => {
    const response = await apiClient.get<ProductionSheet[]>(
      `/api/projects/${projectId}/production-sheets`
    );
    return response.data;
  },

  // Create production sheet
  createProductionSheet: async (data: CreateProductionSheetDto): Promise<ProductionSheet> => {
    const response = await apiClient.post<ProductionSheet>('/api/projects/production-sheets', data);
    return response.data;
  },

  // Get production sheet by ID
  getProductionSheetById: async (id: string): Promise<ProductionSheet> => {
    const response = await apiClient.get<ProductionSheet>(`/api/projects/production-sheets/${id}`);
    return response.data;
  },

  // Get all customers
  getCustomers: async (): Promise<Customer[]> => {
    const response = await apiClient.get<Customer[]>('/api/projects/customers');
    return response.data;
  },

  // Create customer
  createCustomer: async (data: CreateCustomerDto): Promise<Customer> => {
    const response = await apiClient.post<Customer>('/api/projects/customers', data);
    return response.data;
  },
};
