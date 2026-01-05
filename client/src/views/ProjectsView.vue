<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { projectsApi, customersApi } from '../services/api'

const router = useRouter()
const projects = ref<any[]>([])
const customers = ref<any[]>([])
const error = ref('')
const showForm = ref(false)
const form = ref({
  customerId: '',
  name: '',
  quantity: 0,
  deadline: '',
  notes: ''
})

async function loadData() {
  try {
    projects.value = await projectsApi.getAll()
    customers.value = await customersApi.getAll()
  } catch (e: any) {
    error.value = e.message
  }
}

async function createProject() {
  try {
    await projectsApi.create(form.value)
    showForm.value = false
    form.value = { customerId: '', name: '', quantity: 0, deadline: '', notes: '' }
    await loadData()
  } catch (e: any) {
    error.value = e.message
  }
}

async function deleteProject(id: string) {
  if (!confirm('Delete this project?')) return
  try {
    await projectsApi.delete(id)
    await loadData()
  } catch (e: any) {
    error.value = e.message
  }
}

function viewProject(id: string) {
  router.push(`/projects/${id}`)
}

onMounted(loadData)
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-bold">Projects</h1>
      <button @click="showForm = !showForm" class="px-4 py-2 bg-blue-600 text-white rounded">
        {{ showForm ? 'Cancel' : 'New Project' }}
      </button>
    </div>

    <div v-if="error" class="bg-red-100 text-red-700 p-3 rounded mb-4">{{ error }}</div>

    <div v-if="showForm" class="bg-white p-4 rounded border mb-4">
      <h2 class="font-bold mb-3">Create Project</h2>
      <div class="grid gap-3">
        <select v-model="form.customerId" class="border p-2 rounded">
          <option value="">Select Customer</option>
          <option v-for="customer in customers" :key="customer.id" :value="customer.id">
            {{ customer.name }}
          </option>
        </select>
        <input v-model="form.name" placeholder="Project Name" class="border p-2 rounded" />
        <input v-model.number="form.quantity" type="number" placeholder="Quantity" class="border p-2 rounded" />
        <input v-model="form.deadline" type="date" placeholder="Deadline" class="border p-2 rounded" />
        <textarea v-model="form.notes" placeholder="Notes" class="border p-2 rounded"></textarea>
        <button @click="createProject" class="px-4 py-2 bg-blue-600 text-white rounded">Create</button>
      </div>
    </div>

    <div class="grid gap-4">
      <div v-for="project in projects" :key="project.id" class="bg-white p-4 rounded border hover:border-blue-500 cursor-pointer" @click="viewProject(project.id)">
        <div class="flex justify-between items-start">
          <div>
            <h3 class="font-bold">{{ project.name }}</h3>
            <p class="text-sm text-gray-600">Customer: {{ project.customer?.name }}</p>
            <p class="text-sm">Quantity: {{ project.quantity }}</p>
            <p class="text-sm">Status: {{ project.status }}</p>
            <p v-if="project.deadline" class="text-sm">Deadline: {{ project.deadline }}</p>
            <p v-if="project.notes" class="text-sm text-gray-500 mt-1">{{ project.notes }}</p>
          </div>
          <button @click.stop="deleteProject(project.id)" class="text-red-600 text-sm">Delete</button>
        </div>
      </div>
    </div>
  </div>
</template>
