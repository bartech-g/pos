<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <Input
      id="name"
      v-model="formData.name"
      label="Material Name"
      placeholder="Enter material name"
      required
      :error="errors.name"
    />

    <Select
      id="type"
      v-model="formData.type"
      label="Material Type"
      :options="materialTypeOptions"
      placeholder="Select material type"
      required
      :error="errors.type"
    />

    <div class="grid grid-cols-2 gap-4">
      <Input
        id="width"
        v-model="formData.width"
        type="number"
        label="Width (mm)"
        placeholder="0"
        required
        :min="0"
        :step="0.01"
        :error="errors.width"
      />

      <Input
        id="height"
        v-model="formData.height"
        type="number"
        label="Height (mm)"
        placeholder="0"
        required
        :min="0"
        :step="0.01"
        :error="errors.height"
      />
    </div>

    <Input
      id="description"
      v-model="formData.description"
      label="Description"
      placeholder="Enter description (optional)"
      :error="errors.description"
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
import type { Material, MaterialType, CreateMaterialDto, UpdateMaterialDto } from '@/types';

interface Props {
  material?: Material;
  loading?: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  submit: [data: CreateMaterialDto | UpdateMaterialDto];
  cancel: [];
}>();

const formData = ref({
  name: props.material?.name || '',
  type: props.material?.type || ('' as MaterialType | ''),
  width: props.material?.width || 0,
  height: props.material?.height || 0,
  description: props.material?.description || '',
  isActive: props.material?.isActive ?? true,
});

const errors = ref<Record<string, string>>({});

const materialTypeOptions = [
  { value: 'SHEET', label: 'Sheet' },
  { value: 'ROLL', label: 'Roll' },
  { value: 'VINYL', label: 'Vinyl' },
  { value: 'PLASTIC', label: 'Plastic' },
  { value: 'OTHER', label: 'Other' },
];

const submitLabel = props.material ? 'Update Material' : 'Create Material';

watch(
  () => props.material,
  (newMaterial) => {
    if (newMaterial) {
      formData.value = {
        name: newMaterial.name,
        type: newMaterial.type,
        width: newMaterial.width,
        height: newMaterial.height,
        description: newMaterial.description || '',
        isActive: newMaterial.isActive,
      };
    }
  }
);

function validateForm(): boolean {
  errors.value = {};

  if (!formData.value.name.trim()) {
    errors.value.name = 'Material name is required';
  }

  if (!formData.value.type) {
    errors.value.type = 'Material type is required';
  }

  if (formData.value.width <= 0) {
    errors.value.width = 'Width must be greater than 0';
  }

  if (formData.value.height <= 0) {
    errors.value.height = 'Height must be greater than 0';
  }

  return Object.keys(errors.value).length === 0;
}

function handleSubmit() {
  if (!validateForm()) return;

  const data: CreateMaterialDto | UpdateMaterialDto = {
    name: formData.value.name,
    type: formData.value.type as MaterialType,
    width: Number(formData.value.width),
    height: Number(formData.value.height),
    description: formData.value.description || undefined,
    isActive: formData.value.isActive,
  };

  emit('submit', data);
}
</script>
