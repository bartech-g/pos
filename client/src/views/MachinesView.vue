<template>
  <AppLayout>
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <h1 class="text-2xl font-bold text-gray-900">Machines</h1>
        <Button @click="openCreateModal">Add Machine</Button>
      </div>

      <div v-if="machinesStore.error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
        {{ machinesStore.error }}
      </div>

      <div v-if="machinesStore.loading && machines.length === 0" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p class="mt-2 text-gray-600">Loading machines...</p>
      </div>

      <div v-else-if="machines.length === 0" class="text-center py-12 bg-white rounded-lg shadow">
        <p class="text-gray-500">No machines found. Create your first machine to get started.</p>
      </div>

      <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="machine in machines"
          :key="machine.id"
          class="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow"
        >
          <div class="flex items-start justify-between">
            <div class="flex items-center space-x-3">
              <div class="w-4 h-4 rounded-full" :style="{ backgroundColor: machine.color }"></div>
              <div>
                <h3 class="text-lg font-semibold text-gray-900">{{ machine.name }}</h3>
                <p class="text-sm text-gray-500">{{ machine.type }}</p>
              </div>
            </div>
            <span
              :class="machine.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'"
              class="px-2 py-1 text-xs font-medium rounded-full"
            >
              {{ machine.isActive ? 'Active' : 'Inactive' }}
            </span>
          </div>

          <div class="mt-4 space-y-2 text-sm">
            <div class="flex justify-between">
              <span class="text-gray-600">Base Hours:</span>
              <span class="font-medium">{{ machine.baseWorkStart }} - {{ machine.baseWorkEnd }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">Current Hours:</span>
              <span class="font-medium">{{ machine.currentWorkStart }} - {{ machine.currentWorkEnd }}</span>
            </div>
            <div v-if="machine.materials && machine.materials.length > 0">
              <span class="text-gray-600">Materials:</span>
              <div class="mt-1 flex flex-wrap gap-1">
                <span
                  v-for="mm in machine.materials.slice(0, 3)"
                  :key="mm.id"
                  class="inline-block px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded"
                >
                  {{ mm.material?.name }}
                </span>
                <span v-if="machine.materials.length > 3" class="text-xs text-gray-500">
                  +{{ machine.materials.length - 3 }} more
                </span>
              </div>
            </div>
          </div>

          <div class="mt-4 flex gap-2">
            <Button size="sm" variant="secondary" @click="editMachine(machine)" class="flex-1">
              Edit
            </Button>
            <Button size="sm" variant="danger" @click="confirmDelete(machine)" class="flex-1">
              Delete
            </Button>
          </div>
        </div>
      </div>

      <Modal v-model="showModal" :title="editingMachine ? 'Edit Machine' : 'Create Machine'" size="lg">
        <MachineForm
          :machine="editingMachine"
          :loading="formLoading"
          @submit="handleSubmit"
          @cancel="closeModal"
        />
      </Modal>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import AppLayout from '@/components/layout/AppLayout.vue';
import Button from '@/components/ui/Button.vue';
import Modal from '@/components/ui/Modal.vue';
import MachineForm from '@/components/forms/MachineForm.vue';
import { useMachinesStore } from '@/stores/machines';
import type { Machine, CreateMachineDto, UpdateMachineDto } from '@/types';

const machinesStore = useMachinesStore();

const showModal = ref(false);
const editingMachine = ref<Machine | undefined>(undefined);
const formLoading = ref(false);

const machines = computed(() => machinesStore.machines);

onMounted(async () => {
  await machinesStore.fetchMachines();
});

function openCreateModal() {
  editingMachine.value = undefined;
  showModal.value = true;
}

function editMachine(machine: Machine) {
  editingMachine.value = machine;
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
  editingMachine.value = undefined;
}

async function handleSubmit(data: CreateMachineDto | UpdateMachineDto) {
  formLoading.value = true;
  try {
    if (editingMachine.value) {
      await machinesStore.updateMachine(editingMachine.value.id, data);
    } else {
      await machinesStore.createMachine(data as CreateMachineDto);
    }
    closeModal();
  } catch (error) {
    console.error('Failed to save machine:', error);
  } finally {
    formLoading.value = false;
  }
}

async function confirmDelete(machine: Machine) {
  if (confirm(`Are you sure you want to delete ${machine.name}?`)) {
    try {
      await machinesStore.deleteMachine(machine.id);
    } catch (error) {
      console.error('Failed to delete machine:', error);
    }
  }
}
</script>
