<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { materialsApi } from '../services/api'

const materials = ref<any[]>([])
const error = ref('')
const showForm = ref(false)
const form = ref({
  name: '',
  type: 'SHEET',
  width: 0,
  height: 0,
  description: ''
})

async function loadData() {
  try {
    materials.value = await materialsApi.getAll()
  } catch (e: any) {
    error.value = e.message
  }
}

async function createMaterial() {
  try {
    await materialsApi.create(form.value)
    showForm.value = false
    form.value = { name: '', type: 'SHEET', width: 0, height: 0, description: '' }
    await loadData()
  } catch (e: any) {
    error.value = e.message
  }
}

async function deleteMaterial(id: string) {
  if (!confirm('Delete this material?')) return
  try {
    await materialsApi.delete(id)
    await loadData()
  } catch (e: any) {
    error.value = e.message
  }
}

onMounted(loadData)
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-bold">Materials</h1>
      <button @click="showForm = !showForm" class="px-4 py-2 bg-blue-600 text-white rounded">
        {{ showForm ? 'Cancel' : 'New Material' }}
      </button>
    </div>

    <div v-if="error" class="bg-red-100 text-red-700 p-3 rounded mb-4">{{ error }}</div>

    <div v-if="showForm" class="bg-white p-4 rounded border mb-4">
      <h2 class="font-bold mb-3">Create Material</h2>
      <div class="grid gap-3">
        <input v-model="form.name" placeholder="Name" class="border p-2 rounded" />
        <select v-model="form.type" class="border p-2 rounded">
          <option>SHEET</option>
          <option>ROLL</option>
          <option>VINYL</option>
          <option>PLASTIC</option>
          <option>OTHER</option>
        </select>
        <input v-model.number="form.width" type="number" placeholder="Width (mm)" class="border p-2 rounded" />
        <input v-model.number="form.height" type="number" placeholder="Height (mm)" class="border p-2 rounded" />
        <textarea v-model="form.description" placeholder="Description" class="border p-2 rounded"></textarea>
        <button @click="createMaterial" class="px-4 py-2 bg-blue-600 text-white rounded">Create</button>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-4">
      <div v-for="material in materials" :key="material.id" class="bg-white p-4 rounded border">
        <div class="flex justify-between items-start">
          <div>
            <h3 class="font-bold">{{ material.name }}</h3>
            <p class="text-sm text-gray-600">{{ material.type }}</p>
            <p class="text-sm">{{ material.width }} × {{ material.height }} mm</p>
            <p v-if="material.description" class="text-sm text-gray-500 mt-1">{{ material.description }}</p>
          </div>
          <button @click="deleteMaterial(material.id)" class="text-red-600 text-sm">Delete</button>
        </div>
      </div>
    </div>
  </div>
</template>
