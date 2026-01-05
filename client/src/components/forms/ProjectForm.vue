<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <Select
      id="customerId"
      v-model="formData.customerId"
      label="Customer"
      :options="customerOptions"
      placeholder="Select customer"
      required
      :error="errors.customerId"
    />

    <Input
      id="name"
      v-model="formData.name"
      label="Project Name"
      placeholder="Enter project name"
      required
      :error="errors.name"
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
      id="deadline"
      v-model="formData.deadline"
      type="date"
      label="Deadline"
      :error="errors.deadline"
    />

    <Input id="status" v-model="formData.status" label="Status" placeholder="e.g., Active, Pending" />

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
import { useProjectsStore } from '@/stores/projects';
import type { Project, CreateProjectDto, UpdateProjectDto } from '@/types';

interface Props {
  project?: Project;
  loading?: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  submit: [data: CreateProjectDto | UpdateProjectDto];
  cancel: [];
}>();

const projectsStore = useProjectsStore();

const formData = ref({
  customerId: props.project?.customerId || '',
  name: props.project?.name || '',
  quantity: props.project?.quantity || 1,
  deadline: props.project?.deadline?.split('T')[0] || '',
  status: props.project?.status || '',
  notes: props.project?.notes || '',
});

const errors = ref<Record<string, string>>({});

const customerOptions = computed<SelectOption[]>(() => {
  return projectsStore.activeCustomers.map((customer) => ({
    value: customer.id,
    label: customer.name,
  }));
});

const submitLabel = props.project ? 'Update Project' : 'Create Project';

onMounted(async () => {
  if (projectsStore.customers.length === 0) {
    try {
      await projectsStore.fetchCustomers();
    } catch (error) {
      console.error('Failed to fetch customers:', error);
    }
  }
});

watch(
  () => props.project,
  (newProject) => {
    if (newProject) {
      formData.value = {
        customerId: newProject.customerId,
        name: newProject.name,
        quantity: newProject.quantity,
        deadline: newProject.deadline?.split('T')[0] || '',
        status: newProject.status,
        notes: newProject.notes || '',
      };
    }
  }
);

function validateForm(): boolean {
  errors.value = {};

  if (!formData.value.customerId) {
    errors.value.customerId = 'Customer is required';
  }

  if (!formData.value.name.trim()) {
    errors.value.name = 'Project name is required';
  }

  if (formData.value.quantity < 1) {
    errors.value.quantity = 'Quantity must be at least 1';
  }

  return Object.keys(errors.value).length === 0;
}

function handleSubmit() {
  if (!validateForm()) return;

  const data: CreateProjectDto | UpdateProjectDto = {
    customerId: formData.value.customerId,
    name: formData.value.name,
    quantity: Number(formData.value.quantity),
    deadline: formData.value.deadline || undefined,
    status: formData.value.status || undefined,
    notes: formData.value.notes || undefined,
  };

  emit('submit', data);
}
</script>
