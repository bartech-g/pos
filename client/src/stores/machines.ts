import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { machinesApi } from '@/api/machines';
import type {
  Machine,
  MachineType,
  CreateMachineDto,
  UpdateMachineDto,
  AddMachineMaterialDto,
  AddWorkingHoursDto,
  UpdateCurrentScheduleDto,
  AddMaintenanceDto,
} from '@/types';

export const useMachinesStore = defineStore('machines', () => {
  const machines = ref<Machine[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const activeMachines = computed(() => machines.value.filter((m) => m.isActive));

  const getMachinesByType = computed(() => (type: MachineType) =>
    machines.value.filter((m) => m.type === type && m.isActive)
  );

  const getMachineById = computed(() => (id: string) => machines.value.find((m) => m.id === id));

  // Actions
  async function fetchMachines() {
    loading.value = true;
    error.value = null;
    try {
      machines.value = await machinesApi.getAll();
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch machines';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function fetchMachine(id: string) {
    loading.value = true;
    error.value = null;
    try {
      const machine = await machinesApi.getById(id);
      const index = machines.value.findIndex((m) => m.id === id);
      if (index !== -1) {
        machines.value[index] = machine;
      } else {
        machines.value.push(machine);
      }
      return machine;
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch machine';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function createMachine(data: CreateMachineDto) {
    loading.value = true;
    error.value = null;
    try {
      const machine = await machinesApi.create(data);
      machines.value.push(machine);
      return machine;
    } catch (err: any) {
      error.value = err.message || 'Failed to create machine';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function updateMachine(id: string, data: UpdateMachineDto) {
    loading.value = true;
    error.value = null;
    try {
      const machine = await machinesApi.update(id, data);
      const index = machines.value.findIndex((m) => m.id === id);
      if (index !== -1) {
        machines.value[index] = machine;
      }
      return machine;
    } catch (err: any) {
      error.value = err.message || 'Failed to update machine';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function deleteMachine(id: string) {
    loading.value = true;
    error.value = null;
    try {
      await machinesApi.delete(id);
      machines.value = machines.value.filter((m) => m.id !== id);
    } catch (err: any) {
      error.value = err.message || 'Failed to delete machine';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function addMaterial(id: string, data: AddMachineMaterialDto) {
    loading.value = true;
    error.value = null;
    try {
      const machine = await machinesApi.addMaterial(id, data);
      const index = machines.value.findIndex((m) => m.id === id);
      if (index !== -1) {
        machines.value[index] = machine;
      }
      return machine;
    } catch (err: any) {
      error.value = err.message || 'Failed to add material';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function addWorkingHours(id: string, data: AddWorkingHoursDto) {
    loading.value = true;
    error.value = null;
    try {
      const machine = await machinesApi.addWorkingHours(id, data);
      const index = machines.value.findIndex((m) => m.id === id);
      if (index !== -1) {
        machines.value[index] = machine;
      }
      return machine;
    } catch (err: any) {
      error.value = err.message || 'Failed to add working hours';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function updateCurrentSchedule(id: string, data: UpdateCurrentScheduleDto) {
    loading.value = true;
    error.value = null;
    try {
      const machine = await machinesApi.updateCurrentSchedule(id, data);
      const index = machines.value.findIndex((m) => m.id === id);
      if (index !== -1) {
        machines.value[index] = machine;
      }
      return machine;
    } catch (err: any) {
      error.value = err.message || 'Failed to update schedule';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function addMaintenance(id: string, data: AddMaintenanceDto) {
    loading.value = true;
    error.value = null;
    try {
      const machine = await machinesApi.addMaintenance(id, data);
      const index = machines.value.findIndex((m) => m.id === id);
      if (index !== -1) {
        machines.value[index] = machine;
      }
      return machine;
    } catch (err: any) {
      error.value = err.message || 'Failed to add maintenance';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  return {
    machines,
    loading,
    error,
    activeMachines,
    getMachinesByType,
    getMachineById,
    fetchMachines,
    fetchMachine,
    createMachine,
    updateMachine,
    deleteMachine,
    addMaterial,
    addWorkingHours,
    updateCurrentSchedule,
    addMaintenance,
  };
});
