<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <Input
      id="name"
      v-model="formData.name"
      label="Machine Name"
      placeholder="Enter machine name"
      required
      :error="errors.name"
    />

    <Select
      id="type"
      v-model="formData.type"
      label="Machine Type"
      :options="machineTypeOptions"
      placeholder="Select machine type"
      required
      :error="errors.type"
    />

    <div class="grid grid-cols-2 gap-4">
      <Input
        id="baseWorkStart"
        v-model="formData.baseWorkStart"
        type="time"
        label="Base Work Start"
        required
        :error="errors.baseWorkStart"
      />

      <Input
        id="baseWorkEnd"
        v-model="formData.baseWorkEnd"
        type="time"
        label="Base Work End"
        required
        :error="errors.baseWorkEnd"
      />
    </div>

    <Input
      id="color"
      v-model="formData.color"
      type="text"
      label="Color (hex)"
      placeholder="#3b82f6"
      :error="errors.color"
    />

    <div class="flex items-center">
      <input
        id="isActive"
        v-model="formData.isActive"
        type="checkbox"
        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
      />
      <label for="isActive" class="ml-2 block text-sm text-gray-900"> Is Active </label>
    </div>

    <div class="flex justify-end gap-3 pt-4">
      <Button type="button" variant="ghost" @click="emit('cancel')"> Cancel </Button>
      <Button type="submit" :loading="loading"> {{ submitLabel }} </Button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import Input from '@/components/ui/Input.vue';
import Select from '@/components/ui/Select.vue';
import Button from '@/components/ui/Button.vue';
import type { Machine, MachineType, CreateMachineDto, UpdateMachineDto } from '@/types';

interface Props {
  machine?: Machine;
  loading?: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  submit: [data: CreateMachineDto | UpdateMachineDto];
  cancel: [];
}>();

const formData = ref({
  name: props.machine?.name || '',
  type: props.machine?.type || ('' as MachineType | ''),
  baseWorkStart: props.machine?.baseWorkStart || '06:00',
  baseWorkEnd: props.machine?.baseWorkEnd || '14:00',
  color: props.machine?.color || '#3b82f6',
  isActive: props.machine?.isActive ?? true,
});

const errors = ref<Record<string, string>>({});

const machineTypeOptions = [
  { value: 'PRINTER', label: 'Printer' },
  { value: 'CUTTER', label: 'Cutter' },
  { value: 'PRECUT', label: 'Precut' },
  { value: 'OTHER', label: 'Other' },
];

const submitLabel = props.machine ? 'Update Machine' : 'Create Machine';

watch(
  () => props.machine,
  (newMachine) => {
    if (newMachine) {
      formData.value = {
        name: newMachine.name,
        type: newMachine.type,
        baseWorkStart: newMachine.baseWorkStart,
        baseWorkEnd: newMachine.baseWorkEnd,
        color: newMachine.color,
        isActive: newMachine.isActive,
      };
    }
  }
);

function validateForm(): boolean {
  errors.value = {};

  if (!formData.value.name.trim()) {
    errors.value.name = 'Machine name is required';
  }

  if (!formData.value.type) {
    errors.value.type = 'Machine type is required';
  }

  if (!formData.value.baseWorkStart) {
    errors.value.baseWorkStart = 'Start time is required';
  }

  if (!formData.value.baseWorkEnd) {
    errors.value.baseWorkEnd = 'End time is required';
  }

  if (formData.value.color && !/^#[0-9A-F]{6}$/i.test(formData.value.color)) {
    errors.value.color = 'Color must be a valid hex code (e.g., #3b82f6)';
  }

  return Object.keys(errors.value).length === 0;
}

function handleSubmit() {
  if (!validateForm()) return;

  const data: CreateMachineDto | UpdateMachineDto = {
    name: formData.value.name,
    type: formData.value.type as MachineType,
    baseWorkStart: formData.value.baseWorkStart,
    baseWorkEnd: formData.value.baseWorkEnd,
    color: formData.value.color,
    isActive: formData.value.isActive,
  };

  emit('submit', data);
}
</script>
