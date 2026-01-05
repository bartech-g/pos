<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { projectsApi } from '../services/api'

const route = useRoute()
const project = ref<any>(null)
const error = ref('')
const showSheetForm = ref(false)
const sheetForm = ref({
  projectId: '',
  sheetNumber: '',
  notes: ''
})

async function loadData() {
  try {
    const id = route.params.id as string
    project.value = await projectsApi.getById(id)
    sheetForm.value.projectId = id
  } catch (e: any) {
    error.value = e.message
  }
}

async function createProductionSheet() {
  try {
    await projectsApi.createProductionSheet(sheetForm.value)
    showSheetForm.value = false
    sheetForm.value = { ...sheetForm.value, sheetNumber: '', notes: '' }
    await loadData()
  } catch (e: any) {
    error.value = e.message
  }
}

async function deleteSheet(id: string) {
  if (!confirm('Delete this production sheet?')) return
  try {
    await projectsApi.deleteProductionSheet(id)
    await loadData()
  } catch (e: any) {
    error.value = e.message
  }
}

onMounted(loadData)
</script>

<template>
  <div>
    <div v-if="project">
      <div class="mb-4">
        <RouterLink to="/projects" class="text-blue-600 text-sm">← Back to Projects</RouterLink>
      </div>

      <div class="bg-white p-4 rounded border mb-4">
        <h1 class="text-2xl font-bold mb-2">{{ project.name }}</h1>
        <p class="text-gray-600">Customer: {{ project.customer?.name }}</p>
        <p>Quantity: {{ project.quantity }}</p>
        <p>Status: {{ project.status }}</p>
        <p v-if="project.deadline">Deadline: {{ project.deadline }}</p>
        <p v-if="project.notes" class="text-gray-500 mt-2">{{ project.notes }}</p>
      </div>

      <div class="flex justify-between items-center mb-4">
        <h2 class="text-xl font-bold">Production Sheets</h2>
        <button @click="showSheetForm = !showSheetForm" class="px-4 py-2 bg-blue-600 text-white rounded">
          {{ showSheetForm ? 'Cancel' : 'New Sheet' }}
        </button>
      </div>

      <div v-if="error" class="bg-red-100 text-red-700 p-3 rounded mb-4">{{ error }}</div>

      <div v-if="showSheetForm" class="bg-white p-4 rounded border mb-4">
        <h3 class="font-bold mb-3">Create Production Sheet</h3>
        <div class="grid gap-3">
          <input v-model="sheetForm.sheetNumber" placeholder="Sheet Number" class="border p-2 rounded" />
          <textarea v-model="sheetForm.notes" placeholder="Notes" class="border p-2 rounded"></textarea>
          <button @click="createProductionSheet" class="px-4 py-2 bg-blue-600 text-white rounded">Create</button>
        </div>
      </div>

      <div class="grid gap-4">
        <div v-for="sheet in project.productionSheets" :key="sheet.id" class="bg-white p-4 rounded border">
          <div class="flex justify-between items-start">
            <div>
              <h3 class="font-bold">Sheet #{{ sheet.sheetNumber }}</h3>
              <p v-if="sheet.notes" class="text-sm text-gray-500">{{ sheet.notes }}</p>
              <div v-if="sheet.montirs && sheet.montirs.length" class="mt-2">
                <p class="text-sm font-semibold">Montirs: {{ sheet.montirs.length }}</p>
              </div>
            </div>
            <button @click="deleteSheet(sheet.id)" class="text-red-600 text-sm">Delete</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
