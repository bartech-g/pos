import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { materialsApi } from '@/api/materials';
import type { Material, MaterialType, CreateMaterialDto, UpdateMaterialDto } from '@/types';

export const useMaterialsStore = defineStore('materials', () => {
  const materials = ref<Material[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const activeMaterials = computed(() => materials.value.filter((m) => m.isActive));

  const getMaterialsByType = computed(() => (type: MaterialType) =>
    materials.value.filter((m) => m.type === type && m.isActive)
  );

  const getMaterialById = computed(() => (id: string) => materials.value.find((m) => m.id === id));

  // Actions
  async function fetchMaterials() {
    loading.value = true;
    error.value = null;
    try {
      materials.value = await materialsApi.getAll();
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch materials';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function fetchMaterial(id: string) {
    loading.value = true;
    error.value = null;
    try {
      const material = await materialsApi.getById(id);
      const index = materials.value.findIndex((m) => m.id === id);
      if (index !== -1) {
        materials.value[index] = material;
      } else {
        materials.value.push(material);
      }
      return material;
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch material';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function createMaterial(data: CreateMaterialDto) {
    loading.value = true;
    error.value = null;
    try {
      const material = await materialsApi.create(data);
      materials.value.push(material);
      return material;
    } catch (err: any) {
      error.value = err.message || 'Failed to create material';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function updateMaterial(id: string, data: UpdateMaterialDto) {
    loading.value = true;
    error.value = null;
    try {
      const material = await materialsApi.update(id, data);
      const index = materials.value.findIndex((m) => m.id === id);
      if (index !== -1) {
        materials.value[index] = material;
      }
      return material;
    } catch (err: any) {
      error.value = err.message || 'Failed to update material';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function deleteMaterial(id: string) {
    loading.value = true;
    error.value = null;
    try {
      await materialsApi.delete(id);
      materials.value = materials.value.filter((m) => m.id !== id);
    } catch (err: any) {
      error.value = err.message || 'Failed to delete material';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  return {
    materials,
    loading,
    error,
    activeMaterials,
    getMaterialsByType,
    getMaterialById,
    fetchMaterials,
    fetchMaterial,
    createMaterial,
    updateMaterial,
    deleteMaterial,
  };
});
