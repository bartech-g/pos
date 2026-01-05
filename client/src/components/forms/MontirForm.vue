<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <Input id="code" v-model="formData.code" label="Code" placeholder="Enter montir code" required :error="errors.code" />

    <Input id="name" v-model="formData.name" label="Name" placeholder="Enter montir name" required :error="errors.name" />

    <Select
      id="materialId"
      v-model="formData.materialId"
      label="Material"
      :options="materialOptions"
      placeholder="Select material"
      required
      :error="errors.materialId"
    />

    <Input
      id="quantity"
      v-model="formData.quantity"
      type="number"
      label="Quantity"
      placeholder="0"
      required
      :min="1"
      :error="errors.quantity"
    />

    <Input
      id="sheetsRequired"
      v-model="formData.sheetsRequired"
      type="number"
      label="Sheets Required"
      placeholder="0"
      :min="0"
      :error="errors.sheetsRequired"
    />

    <div class="flex items-center">
      <input
        id="isPrecut"
        v-model="formData.isPrecut"
        type="checkbox"
        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
      />
      <label for="isPrecut" class="ml-2 block text-sm text-gray-900"> Is Precut </label>
    </div>

    <Input id="notes" v-model="formData.notes" label="Notes" placeholder="Additional notes" />

    <div class="flex justify-end gap-3 pt-4">
      <Button type="button" variant="ghost" @click="emit('cancel')"> Cancel </Button>
      <Button type="submit" :loading="loading"> {{ submitLabel }} </Button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue';
import Input from '@/components/ui/Input.vue';
import Select, { type SelectOption } from '@/components/ui/Select.vue';
import Button from '@/components/ui/Button.vue';
import { useMaterialsStore } from '@/stores/materials';
import type { Montir, CreateMontirDto, UpdateMontirDto } from '@/types';

interface Props {
  montir?: Montir;
  productionSheetId: string;
  loading?: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  submit: [data: CreateMontirDto | UpdateMontirDto];
  cancel: [];
}>();

const materialsStore = useMaterialsStore();

const formData = ref({
  code: props.montir?.code || '',
  name: props.montir?.name || '',
  materialId: props.montir?.materialId || '',
  quantity: props.montir?.quantity || 1,
  sheetsRequired: props.montir?.sheetsRequired || 0,
  isPrecut: props.montir?.isPrecut ?? false,
  notes: props.montir?.notes || '',
});

const errors = ref<Record<string, string>>({});

const materialOptions = computed<SelectOption[]>(() => {
  return materialsStore.activeMaterials.map((material) => ({
    value: material.id,
    label: `${material.name} (${material.width}x${material.height}mm)`,
  }));
});

const submitLabel = props.montir ? 'Update Montir' : 'Create Montir';

onMounted(async () => {
  if (materialsStore.materials.length === 0) {
    try {
      await materialsStore.fetchMaterials();
    } catch (error) {
      console.error('Failed to fetch materials:', error);
    }
  }
});

watch(
  () => props.montir,
  (newMontir) => {
    if (newMontir) {
      formData.value = {
        code: newMontir.code,
        name: newMontir.name,
        materialId: newMontir.materialId,
        quantity: newMontir.quantity,
        sheetsRequired: newMontir.sheetsRequired || 0,
        isPrecut: newMontir.isPrecut,
        notes: newMontir.notes || '',
      };
    }
  }
);

function validateForm(): boolean {
  errors.value = {};

  if (!formData.value.code.trim()) {
    errors.value.code = 'Code is required';
  }

  if (!formData.value.name.trim()) {
    errors.value.name = 'Name is required';
  }

  if (!formData.value.materialId) {
    errors.value.materialId = 'Material is required';
  }

  if (formData.value.quantity < 1) {
    errors.value.quantity = 'Quantity must be at least 1';
  }

  return Object.keys(errors.value).length === 0;
}

function handleSubmit() {
  if (!validateForm()) return;

  const data: CreateMontirDto | UpdateMontirDto = props.montir
    ? {
        code: formData.value.code,
        name: formData.value.name,
        materialId: formData.value.materialId,
        quantity: Number(formData.value.quantity),
        sheetsRequired: formData.value.sheetsRequired ? Number(formData.value.sheetsRequired) : undefined,
        isPrecut: formData.value.isPrecut,
        notes: formData.value.notes || undefined,
      }
    : {
        productionSheetId: props.productionSheetId,
        code: formData.value.code,
        name: formData.value.name,
        materialId: formData.value.materialId,
        quantity: Number(formData.value.quantity),
        sheetsRequired: formData.value.sheetsRequired ? Number(formData.value.sheetsRequired) : undefined,
        isPrecut: formData.value.isPrecut,
        notes: formData.value.notes || undefined,
      };

  emit('submit', data);
}
</script>
