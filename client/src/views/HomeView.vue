<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { healthApi } from '../services/api'

const health = ref<any>(null)
const error = ref('')

onMounted(async () => {
  try {
    health.value = await healthApi.check()
  } catch (e: any) {
    error.value = e.message
  }
})
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold mb-4">POS API Test Client</h1>
    <div class="bg-white p-4 rounded border">
      <h2 class="font-bold mb-2">Health Check</h2>
      <div v-if="health" class="text-green-600">
        Status: {{ health.status }} - {{ health.timestamp }}
      </div>
      <div v-if="error" class="text-red-600">Error: {{ error }}</div>
    </div>
    <div class="mt-6 grid grid-cols-2 gap-4">
      <RouterLink to="/machines" class="bg-white p-4 rounded border hover:border-blue-500">
        <h3 class="font-bold">Machines</h3>
        <p class="text-sm text-gray-600">Manage printing/cutting machines</p>
      </RouterLink>
      <RouterLink to="/materials" class="bg-white p-4 rounded border hover:border-blue-500">
        <h3 class="font-bold">Materials</h3>
        <p class="text-sm text-gray-600">Manage production materials</p>
      </RouterLink>
      <RouterLink to="/customers" class="bg-white p-4 rounded border hover:border-blue-500">
        <h3 class="font-bold">Customers</h3>
        <p class="text-sm text-gray-600">Manage customer records</p>
      </RouterLink>
      <RouterLink to="/projects" class="bg-white p-4 rounded border hover:border-blue-500">
        <h3 class="font-bold">Projects</h3>
        <p class="text-sm text-gray-600">Manage customer projects</p>
      </RouterLink>
      <RouterLink to="/montirs" class="bg-white p-4 rounded border hover:border-blue-500">
        <h3 class="font-bold">Montirs</h3>
        <p class="text-sm text-gray-600">Manage production work orders</p>
      </RouterLink>
      <RouterLink to="/tasks" class="bg-white p-4 rounded border hover:border-blue-500">
        <h3 class="font-bold">Tasks</h3>
        <p class="text-sm text-gray-600">View and manage all tasks</p>
      </RouterLink>
    </div>
  </div>
</template>
