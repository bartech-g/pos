const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

// Machines API
export const machinesApi = {
  getAll: () => request<any[]>('/api/machines'),
  getById: (id: string) => request<any>(`/api/machines/${id}`),
  create: (data: any) => request<any>('/api/machines', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => request<any>(`/api/machines/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) => request<any>(`/api/machines/${id}`, { method: 'DELETE' }),
  addMaterial: (id: string, data: any) => request<any>(`/api/machines/${id}/materials`, { method: 'POST', body: JSON.stringify(data) }),
  removeMaterial: (id: string, materialId: string) => request<any>(`/api/machines/${id}/materials/${materialId}`, { method: 'DELETE' }),
  addWorkingHours: (id: string, data: any) => request<any>(`/api/machines/${id}/working-hours`, { method: 'POST', body: JSON.stringify(data) }),
  updateSchedule: (id: string, data: any) => request<any>(`/api/machines/${id}/current-schedule`, { method: 'PUT', body: JSON.stringify(data) }),
  addMaintenance: (id: string, data: any) => request<any>(`/api/machines/${id}/maintenance`, { method: 'POST', body: JSON.stringify(data) }),
  getMaintenance: (id: string) => request<any[]>(`/api/machines/${id}/maintenance`),
  deleteMaintenance: (id: string, maintenanceId: string) => request<any>(`/api/machines/${id}/maintenance/${maintenanceId}`, { method: 'DELETE' }),
};

// Materials API
export const materialsApi = {
  getAll: (type?: string) => request<any[]>(`/api/materials${type ? `?type=${type}` : ''}`),
  getById: (id: string) => request<any>(`/api/materials/${id}`),
  create: (data: any) => request<any>('/api/materials', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => request<any>(`/api/materials/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) => request<any>(`/api/materials/${id}`, { method: 'DELETE' }),
};

// Projects API
export const projectsApi = {
  getAll: (status?: string) => request<any[]>(`/api/projects${status ? `?status=${status}` : ''}`),
  getById: (id: string) => request<any>(`/api/projects/${id}`),
  create: (data: any) => request<any>('/api/projects', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => request<any>(`/api/projects/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) => request<any>(`/api/projects/${id}`, { method: 'DELETE' }),
  getProductionSheets: (projectId: string) => request<any[]>(`/api/projects/${projectId}/production-sheets`),
  createProductionSheet: (data: any) => request<any>('/api/projects/production-sheets', { method: 'POST', body: JSON.stringify(data) }),
  getProductionSheetById: (id: string) => request<any>(`/api/projects/production-sheets/${id}`),
  deleteProductionSheet: (id: string) => request<any>(`/api/projects/production-sheets/${id}`, { method: 'DELETE' }),
};

// Customers API
export const customersApi = {
  getAll: () => request<any[]>('/api/projects/customers'),
  create: (data: any) => request<any>('/api/projects/customers', { method: 'POST', body: JSON.stringify(data) }),
};

// Montirs API
export const montirsApi = {
  getAll: (productionSheetId?: string) => request<any[]>(`/api/montirs${productionSheetId ? `?productionSheetId=${productionSheetId}` : ''}`),
  getById: (id: string) => request<any>(`/api/montirs/${id}`),
  create: (data: any) => request<any>('/api/montirs', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => request<any>(`/api/montirs/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) => request<any>(`/api/montirs/${id}`, { method: 'DELETE' }),
};

// Tasks API
export const tasksApi = {
  getAll: (params?: any) => {
    const query = new URLSearchParams(params).toString();
    return request<any[]>(`/api/tasks${query ? `?${query}` : ''}`);
  },
  getQueue: (processType?: string) => request<any[]>(`/api/tasks/queue${processType ? `?processType=${processType}` : ''}`),
  getTimeline: (params?: any) => {
    const query = new URLSearchParams(params).toString();
    return request<any[]>(`/api/tasks/timeline${query ? `?${query}` : ''}`);
  },
  getById: (id: string) => request<any>(`/api/tasks/${id}`),
  schedule: (id: string, data: any) => request<any>(`/api/tasks/${id}/schedule`, { method: 'POST', body: JSON.stringify(data) }),
  unschedule: (id: string, reason?: string) => request<any>(`/api/tasks/${id}/unschedule`, { method: 'POST', body: JSON.stringify({ reason }) }),
  updateStatus: (id: string, data: any) => request<any>(`/api/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify(data) }),
  update: (id: string, data: any) => request<any>(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) => request<any>(`/api/tasks/${id}`, { method: 'DELETE' }),
};

// Health check
export const healthApi = {
  check: () => request<{ status: string; timestamp: string }>('/health'),
};
