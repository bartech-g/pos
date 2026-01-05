<template>
  <AppLayout>
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      <p class="mt-2 text-gray-600">Loading production sheet...</p>
    </div>

    <div v-else-if="productionSheet" class="space-y-6">
      <div class="flex items-center gap-4">
        <Button variant="ghost" @click="router.back()">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </Button>
        <h1 class="text-2xl font-bold text-gray-900">
          Production Sheet: {{ productionSheet.sheetNumber }}
        </h1>
      </div>

      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-semibold mb-4">Sheet Information</h2>
        <dl class="grid grid-cols-2 gap-4">
          <div>
            <dt class="text-sm font-medium text-gray-500">Sheet Number</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ productionSheet.sheetNumber }}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Description</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ productionSheet.description || '-' }}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Estimated Duration</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ productionSheet.estimatedDuration || '-' }}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Project</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ productionSheet.project?.name || '-' }}</dd>
          </div>
        </dl>
      </div>

      <div class="space-y-4">
        <div class="flex justify-between items-center">
          <h2 class="text-lg font-semibold">Montirs</h2>
          <Button @click="openCreateMontirModal">Add Montir</Button>
        </div>

        <div v-if="montirs.length === 0" class="text-center py-8 bg-white rounded-lg shadow">
          <p class="text-gray-500">No montirs found. Add your first montir to get started.</p>
        </div>

        <div v-else class="bg-white rounded-lg shadow overflow-hidden">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Material</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sheets</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Precut</th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="montir in montirs" :key="montir.id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {{ montir.code }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ montir.name }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ montir.material?.name }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ montir.quantity }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ montir.sheetsRequired || '-' }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span v-if="montir.isPrecut" class="px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                    Yes
                  </span>
                  <span v-else class="text-sm text-gray-500">No</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                  <Button size="sm" variant="secondary" @click="editMontir(montir)">
                    Edit
                  </Button>
                  <Button size="sm" variant="danger" @click="confirmDeleteMontir(montir)">
                    Delete
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <Modal v-model="showMontirModal" :title="editingMontir ? 'Edit Montir' : 'Create Montir'" size="lg">
        <MontirForm
          :montir="editingMontir"
          :production-sheet-id="productionSheetId"
          :loading="formLoading"
          @submit="handleMontirSubmit"
          @cancel="closeMontirModal"
        />
      </Modal>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppLayout from '@/components/layout/AppLayout.vue';
import Button from '@/components/ui/Button.vue';
import Modal from '@/components/ui/Modal.vue';
import MontirForm from '@/components/forms/MontirForm.vue';
import { useProjectsStore } from '@/stores/projects';
import { useMontirsStore } from '@/stores/montirs';
import type { Montir, CreateMontirDto, UpdateMontirDto } from '@/types';

const route = useRoute();
const router = useRouter();
const projectsStore = useProjectsStore();
const montirsStore = useMontirsStore();

const productionSheetId = route.params.id as string;
const loading = ref(false);
const showMontirModal = ref(false);
const editingMontir = ref<Montir | undefined>(undefined);
const formLoading = ref(false);

const productionSheet = computed(() => projectsStore.getProductionSheetById(productionSheetId));
const montirs = computed(() =>
  montirsStore.getMontirsByProductionSheet(productionSheetId)
);

onMounted(async () => {
  loading.value = true;
  try {
    await projectsStore.fetchProductionSheet(productionSheetId);
    await montirsStore.fetchMontirs();
  } catch (error) {
    console.error('Failed to load production sheet:', error);
  } finally {
    loading.value = false;
  }
});

function openCreateMontirModal() {
  editingMontir.value = undefined;
  showMontirModal.value = true;
}

function editMontir(montir: Montir) {
  editingMontir.value = montir;
  showMontirModal.value = true;
}

function closeMontirModal() {
  showMontirModal.value = false;
  editingMontir.value = undefined;
}

async function handleMontirSubmit(data: CreateMontirDto | UpdateMontirDto) {
  formLoading.value = true;
  try {
    if (editingMontir.value) {
      await montirsStore.updateMontir(editingMontir.value.id, data);
    } else {
      await montirsStore.createMontir(data as CreateMontirDto);
    }
    closeMontirModal();
  } catch (error) {
    console.error('Failed to save montir:', error);
  } finally {
    formLoading.value = false;
  }
}

async function confirmDeleteMontir(montir: Montir) {
  if (confirm(`Are you sure you want to delete ${montir.name}?`)) {
    try {
      await montirsStore.deleteMontir(montir.id);
    } catch (error) {
      console.error('Failed to delete montir:', error);
    }
  }
}
</script>
