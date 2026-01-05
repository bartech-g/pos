<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { tasksApi, machinesApi } from '../services/api'

const tasks = ref<any[]>([])
const machines = ref<any[]>([])
const error = ref('')
const showScheduleForm = ref<string | null>(null)
const scheduleForm = ref({
  machineId: '',
  scheduledStart: '',
  scheduledEnd: '',
  estimatedDuration: null
})

async function loadData() {
  try {
    tasks.value = await tasksApi.getAll()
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

async function unscheduleTask(taskId: string) {
  if (!confirm('Unschedule this task?')) return
  try {
    await tasksApi.unschedule(taskId)
    await loadData()
  } catch (e: any) {
    error.value = e.message
  }
}

async function updateTaskStatus(taskId: string, status: string) {
  try {
    await tasksApi.updateStatus(taskId, { status })
    await loadData()
  } catch (e: any) {
    error.value = e.message
  }
}

async function deleteTask(id: string) {
  if (!confirm('Delete this task?')) return
  try {
    await tasksApi.delete(id)
    await loadData()
  } catch (e: any) {
    error.value = e.message
  }
}

function getStatusColor(status: string) {
  const colors: any = {
    PENDING: 'text-gray-600',
    SCHEDULED: 'text-blue-600',
    IN_PROGRESS: 'text-yellow-600',
    COMPLETED: 'text-green-600',
    STOPPED: 'text-red-600'
  }
  return colors[status] || 'text-gray-600'
}

onMounted(loadData)
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-bold">Tasks</h1>
      <div class="flex gap-2">
        <RouterLink to="/tasks/queue" class="px-4 py-2 border rounded hover:bg-gray-50">Queue</RouterLink>
        <RouterLink to="/tasks/timeline" class="px-4 py-2 border rounded hover:bg-gray-50">Timeline</RouterLink>
      </div>
    </div>

    <div v-if="error" class="bg-red-100 text-red-700 p-3 rounded mb-4">{{ error }}</div>

    <div class="grid gap-4">
      <div v-for="task in tasks" :key="task.id" class="bg-white p-4 rounded border">
        <div class="flex justify-between items-start">
          <div class="flex-1">
            <div class="flex items-center gap-2 mb-1">
              <h3 class="font-bold">{{ task.processType }}</h3>
              <span :class="['text-sm font-semibold', getStatusColor(task.status)]">{{ task.status }}</span>
            </div>
            <p class="text-sm text-gray-600">
              Montir: {{ task.montir?.code }} - {{ task.montir?.name }}
            </p>
            <p v-if="task.montir?.productionSheet" class="text-sm text-gray-600">
              Project: {{ task.montir.productionSheet.project?.name }}
            </p>
            <p class="text-sm">Quantity: {{ task.quantity }} {{ task.quantityUnit }}</p>
            <p v-if="task.machine" class="text-sm">Machine: {{ task.machine.name }}</p>
            <p v-if="task.scheduledStart" class="text-sm">Scheduled: {{ task.scheduledStart }} - {{ task.scheduledEnd }}</p>
            <p v-if="task.progress !== null" class="text-sm">Progress: {{ task.progress }}%</p>
            <p v-if="task.queuePosition !== null" class="text-sm">Queue Position: {{ task.queuePosition }}</p>
          </div>
          <div class="flex flex-col gap-2">
            <button v-if="task.status === 'PENDING'" @click="showScheduleForm = task.id" class="text-sm text-blue-600">
              Schedule
            </button>
            <button v-if="task.status === 'SCHEDULED'" @click="unscheduleTask(task.id)" class="text-sm text-orange-600">
              Unschedule
            </button>
            <button v-if="task.status === 'SCHEDULED'" @click="updateTaskStatus(task.id, 'IN_PROGRESS')" class="text-sm text-green-600">
              Start
            </button>
            <button v-if="task.status === 'IN_PROGRESS'" @click="updateTaskStatus(task.id, 'COMPLETED')" class="text-sm text-green-600">
              Complete
            </button>
            <button @click="deleteTask(task.id)" class="text-sm text-red-600">Delete</button>
          </div>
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
            <input v-model.number="scheduleForm.estimatedDuration" type="number" placeholder="Duration (hours, optional)" class="border p-2 rounded" />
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
