<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { tasksApi } from '../services/api'

const tasks = ref<any[]>([])
const error = ref('')
const filters = ref({
  processType: '',
  startDate: '',
  endDate: ''
})

async function loadData() {
  try {
    const params: any = {}
    if (filters.value.processType) params.processType = filters.value.processType
    if (filters.value.startDate) params.startDate = filters.value.startDate
    if (filters.value.endDate) params.endDate = filters.value.endDate
    tasks.value = await tasksApi.getTimeline(params)
  } catch (e: any) {
    error.value = e.message
  }
}

function getStatusColor(status: string) {
  const colors: any = {
    SCHEDULED: 'bg-blue-100 border-blue-300',
    IN_PROGRESS: 'bg-yellow-100 border-yellow-300',
    COMPLETED: 'bg-green-100 border-green-300',
    STOPPED: 'bg-red-100 border-red-300'
  }
  return colors[status] || 'bg-gray-100 border-gray-300'
}

onMounted(loadData)
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-bold">Task Timeline</h1>
      <RouterLink to="/tasks" class="text-blue-600">← Back to Tasks</RouterLink>
    </div>

    <div class="bg-white p-4 rounded border mb-4">
      <h2 class="font-bold mb-3">Filters</h2>
      <div class="grid grid-cols-3 gap-3">
        <select v-model="filters.processType" @change="loadData" class="border p-2 rounded">
          <option value="">All Process Types</option>
          <option>PRINT</option>
          <option>CUT</option>
          <option>PRECUT</option>
        </select>
        <input v-model="filters.startDate" @change="loadData" type="date" placeholder="Start Date" class="border p-2 rounded" />
        <input v-model="filters.endDate" @change="loadData" type="date" placeholder="End Date" class="border p-2 rounded" />
      </div>
    </div>

    <div v-if="error" class="bg-red-100 text-red-700 p-3 rounded mb-4">{{ error }}</div>

    <div v-if="tasks.length === 0" class="bg-gray-100 p-4 rounded text-center text-gray-600">
      No scheduled tasks
    </div>

    <div class="grid gap-3">
      <div v-for="task in tasks" :key="task.id" :class="['p-4 rounded border-l-4', getStatusColor(task.status)]">
        <div class="flex justify-between items-start">
          <div>
            <div class="flex items-center gap-2 mb-1">
              <h3 class="font-bold">{{ task.processType }}</h3>
              <span class="text-sm font-semibold">{{ task.status }}</span>
            </div>
            <p class="text-sm">Machine: {{ task.machine?.name }}</p>
            <p class="text-sm">Montir: {{ task.montir?.code }} - {{ task.montir?.name }}</p>
            <p class="text-sm">Quantity: {{ task.quantity }} {{ task.quantityUnit }}</p>
            <div class="flex gap-4 mt-2 text-sm">
              <span>Start: {{ task.scheduledStart }}</span>
              <span>End: {{ task.scheduledEnd }}</span>
            </div>
            <p v-if="task.progress !== null" class="text-sm mt-1">Progress: {{ task.progress }}%</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
