import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { montirsApi } from '@/api/montirs';
import type { Montir, CreateMontirDto, UpdateMontirDto } from '@/types';

export const useMontirsStore = defineStore('montirs', () => {
  const montirs = ref<Montir[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const getMontirById = computed(() => (id: string) => montirs.value.find((m) => m.id === id));

  const getMontirsByProductionSheet = computed(() => (productionSheetId: string) =>
    montirs.value.filter((m) => m.productionSheetId === productionSheetId)
  );

  const getPrecut = computed(() => montirs.value.filter((m) => m.isPrecut));

  // Actions
  async function fetchMontirs() {
    loading.value = true;
    error.value = null;
    try {
      montirs.value = await montirsApi.getAll();
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch montirs';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function fetchMontir(id: string) {
    loading.value = true;
    error.value = null;
    try {
      const montir = await montirsApi.getById(id);
      const index = montirs.value.findIndex((m) => m.id === id);
      if (index !== -1) {
        montirs.value[index] = montir;
      } else {
        montirs.value.push(montir);
      }
      return montir;
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch montir';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function createMontir(data: CreateMontirDto) {
    loading.value = true;
    error.value = null;
    try {
      const montir = await montirsApi.create(data);
      montirs.value.push(montir);
      return montir;
    } catch (err: any) {
      error.value = err.message || 'Failed to create montir';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function updateMontir(id: string, data: UpdateMontirDto) {
    loading.value = true;
    error.value = null;
    try {
      const montir = await montirsApi.update(id, data);
      const index = montirs.value.findIndex((m) => m.id === id);
      if (index !== -1) {
        montirs.value[index] = montir;
      }
      return montir;
    } catch (err: any) {
      error.value = err.message || 'Failed to update montir';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function deleteMontir(id: string) {
    loading.value = true;
    error.value = null;
    try {
      await montirsApi.delete(id);
      montirs.value = montirs.value.filter((m) => m.id !== id);
    } catch (err: any) {
      error.value = err.message || 'Failed to delete montir';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  return {
    montirs,
    loading,
    error,
    getMontirById,
    getMontirsByProductionSheet,
    getPrecut,
    fetchMontirs,
    fetchMontir,
    createMontir,
    updateMontir,
    deleteMontir,
  };
});
