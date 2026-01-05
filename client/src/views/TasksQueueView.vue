<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { tasksApi, machinesApi } from '../services/api'

const tasks = ref<any[]>([])
const machines = ref<any[]>([])
const error = ref('')
const processType = ref('')
const showScheduleForm = ref<string | null>(null)
const scheduleForm = ref({
  machineId: '',
  scheduledStart: '',
  scheduledEnd: '',
  estimatedDuration: null
})

async function loadData() {
  try {
    tasks.value = await tasksApi.getQueue(processType.value || undefined)
    machines.value = await machinesApi.getAll()
  } catch (e: any) {
    error.value = e.message
  }
}

async function scheduleTask(taskId: string) {
  try {
    await tasksApi.schedule(taskId, scheduleForm.value)
    showScheduleForm.value = null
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
      <h1 class="text-2xl font-bold">Task Queue</h1>
      <RouterLink to="/tasks" class="text-blue-600">← Back to Tasks</RouterLink>
    </div>

    <div class="mb-4">
      <select v-model="processType" @change="loadData" class="border p-2 rounded">
        <option value="">All Process Types</option>
        <option>PRINT</option>
        <option>CUT</option>
        <option>PRECUT</option>
      </select>
    </div>

    <div v-if="error" class="bg-red-100 text-red-700 p-3 rounded mb-4">{{ error }}</div>

    <div v-if="tasks.length === 0" class="bg-gray-100 p-4 rounded text-center text-gray-600">
      No tasks in queue
    </div>

    <div class="grid gap-4">
      <div v-for="task in tasks" :key="task.id" class="bg-white p-4 rounded border">
        <div class="flex justify-between items-start">
          <div class="flex-1">
            <div class="flex items-center gap-2 mb-1">
              <h3 class="font-bold">{{ task.processType }}</h3>
              <span class="text-sm bg-gray-200 px-2 py-1 rounded">Position: {{ task.queuePosition }}</span>
            </div>
            <p class="text-sm text-gray-600">
              Montir: {{ task.montir?.code }} - {{ task.montir?.name }}
            </p>
            <p class="text-sm">Quantity: {{ task.quantity }} {{ task.quantityUnit }}</p>
          </div>
          <button @click="showScheduleForm = task.id" class="text-sm text-blue-600">
            Schedule
          </button>
        </div>

        <div v-if="showScheduleForm === task.id" class="mt-3 bg-gray-50 p-3 rounded">
          <h4 class="font-semibold text-sm mb-2">Schedule Task</h4>
          <div class="grid gap-2">
            <select v-model="scheduleForm.machineId" class="border p-2 rounded">
              <option value="">Select Machine</option>
              <option v-for="machine in machines" :key="machine.id" :value="machine.id">
                {{ machine.name }} ({{ machine.type }})
              </option>
            </select>
            <input v-model="scheduleForm.scheduledStart" type="date" class="border p-2 rounded" />
            <input v-model="scheduleForm.scheduledEnd" type="date" class="border p-2 rounded" />
            <div class="flex gap-2">
              <button @click="scheduleTask(task.id)" class="px-3 py-1 bg-blue-600 text-white rounded text-sm">Schedule</button>
              <button @click="showScheduleForm = null" class="px-3 py-1 border rounded text-sm">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
