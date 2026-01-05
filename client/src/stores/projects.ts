import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { projectsApi } from '@/api/projects';
import type {
  Project,
  ProductionSheet,
  Customer,
  CreateProjectDto,
  UpdateProjectDto,
  CreateProductionSheetDto,
  CreateCustomerDto,
} from '@/types';

export const useProjectsStore = defineStore('projects', () => {
  const projects = ref<Project[]>([]);
  const productionSheets = ref<ProductionSheet[]>([]);
  const customers = ref<Customer[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const getProjectById = computed(() => (id: string) => projects.value.find((p) => p.id === id));

  const getProductionSheetById = computed(() => (id: string) =>
    productionSheets.value.find((ps) => ps.id === id)
  );

  const getCustomerById = computed(() => (id: string) => customers.value.find((c) => c.id === id));

  const activeCustomers = computed(() => customers.value.filter((c) => c.isActive));

  // Actions
  async function fetchProjects() {
    loading.value = true;
    error.value = null;
    try {
      projects.value = await projectsApi.getAll();
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch projects';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function fetchProject(id: string) {
    loading.value = true;
    error.value = null;
    try {
      const project = await projectsApi.getById(id);
      const index = projects.value.findIndex((p) => p.id === id);
      if (index !== -1) {
        projects.value[index] = project;
      } else {
        projects.value.push(project);
      }
      return project;
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch project';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function createProject(data: CreateProjectDto) {
    loading.value = true;
    error.value = null;
    try {
      const project = await projectsApi.create(data);
      projects.value.push(project);
      return project;
    } catch (err: any) {
      error.value = err.message || 'Failed to create project';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function updateProject(id: string, data: UpdateProjectDto) {
    loading.value = true;
    error.value = null;
    try {
      const project = await projectsApi.update(id, data);
      const index = projects.value.findIndex((p) => p.id === id);
      if (index !== -1) {
        projects.value[index] = project;
      }
      return project;
    } catch (err: any) {
      error.value = err.message || 'Failed to update project';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function deleteProject(id: string) {
    loading.value = true;
    error.value = null;
    try {
      await projectsApi.delete(id);
      projects.value = projects.value.filter((p) => p.id !== id);
    } catch (err: any) {
      error.value = err.message || 'Failed to delete project';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function fetchProductionSheets(projectId: string) {
    loading.value = true;
    error.value = null;
    try {
      const sheets = await projectsApi.getProductionSheets(projectId);
      // Update productionSheets array with fetched sheets
      sheets.forEach((sheet) => {
        const index = productionSheets.value.findIndex((ps) => ps.id === sheet.id);
        if (index !== -1) {
          productionSheets.value[index] = sheet;
        } else {
          productionSheets.value.push(sheet);
        }
      });
      return sheets;
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch production sheets';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function createProductionSheet(data: CreateProductionSheetDto) {
    loading.value = true;
    error.value = null;
    try {
      const sheet = await projectsApi.createProductionSheet(data);
      productionSheets.value.push(sheet);
      return sheet;
    } catch (err: any) {
      error.value = err.message || 'Failed to create production sheet';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function fetchProductionSheet(id: string) {
    loading.value = true;
    error.value = null;
    try {
      const sheet = await projectsApi.getProductionSheetById(id);
      const index = productionSheets.value.findIndex((ps) => ps.id === id);
      if (index !== -1) {
        productionSheets.value[index] = sheet;
      } else {
        productionSheets.value.push(sheet);
      }
      return sheet;
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch production sheet';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function fetchCustomers() {
    loading.value = true;
    error.value = null;
    try {
      customers.value = await projectsApi.getCustomers();
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch customers';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function createCustomer(data: CreateCustomerDto) {
    loading.value = true;
    error.value = null;
    try {
      const customer = await projectsApi.createCustomer(data);
      customers.value.push(customer);
      return customer;
    } catch (err: any) {
      error.value = err.message || 'Failed to create customer';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  return {
    projects,
    productionSheets,
    customers,
    loading,
    error,
    getProjectById,
    getProductionSheetById,
    getCustomerById,
    activeCustomers,
    fetchProjects,
    fetchProject,
    createProject,
    updateProject,
    deleteProject,
    fetchProductionSheets,
    createProductionSheet,
    fetchProductionSheet,
    fetchCustomers,
    createCustomer,
  };
});
