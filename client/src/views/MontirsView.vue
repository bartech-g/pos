<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { montirsApi, materialsApi, projectsApi } from '../services/api'

const montirs = ref<any[]>([])
const materials = ref<any[]>([])
const productionSheets = ref<any[]>([])
const error = ref('')
const showForm = ref(false)
const form = ref({
  productionSheetId: '',
  materialId: '',
  code: '',
  name: '',
  quantity: 0,
  sheetsRequired: null,
  isPrecut: false,
  notes: '',
  tasks: [{ processType: 'PRINT', quantity: 0, quantityUnit: 'pcs' }]
})

async function loadData() {
  try {
    montirs.value = await montirsApi.getAll()
    materials.value = await materialsApi.getAll()
    const projects = await projectsApi.getAll()
    productionSheets.value = projects.flatMap(p =>
      (p.productionSheets || []).map((s: any) => ({ ...s, projectName: p.name }))
    )
  } catch (e: any) {
    error.value = e.message
  }
}

async function createMontir() {
  try {
    await montirsApi.create(form.value)
    showForm.value = false
    form.value = {
      productionSheetId: '',
      materialId: '',
      code: '',
      name: '',
      quantity: 0,
      sheetsRequired: null,
      isPrecut: false,
      notes: '',
      tasks: [{ processType: 'PRINT', quantity: 0, quantityUnit: 'pcs' }]
    }
    await loadData()
  } catch (e: any) {
    error.value = e.message
  }
}

async function deleteMontir(id: string) {
  if (!confirm('Delete this montir?')) return
  try {
    await montirsApi.delete(id)
    await loadData()
  } catch (e: any) {
    error.value = e.message
  }
}

function addTask() {
  form.value.tasks.push({ processType: 'PRINT', quantity: 0, quantityUnit: 'pcs' })
}

function removeTask(index: number) {
  form.value.tasks.splice(index, 1)
}

onMounted(loadData)
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-bold">Montirs</h1>
      <button @click="showForm = !showForm" class="px-4 py-2 bg-blue-600 text-white rounded">
        {{ showForm ? 'Cancel' : 'New Montir' }}
      </button>
    </div>

    <div v-if="error" class="bg-red-100 text-red-700 p-3 rounded mb-4">{{ error }}</div>

    <div v-if="showForm" class="bg-white p-4 rounded border mb-4">
      <h2 class="font-bold mb-3">Create Montir</h2>
      <div class="grid gap-3">
        <select v-model="form.productionSheetId" class="border p-2 rounded">
          <option value="">Select Production Sheet</option>
          <option v-for="sheet in productionSheets" :key="sheet.id" :value="sheet.id">
            {{ sheet.projectName }} - Sheet #{{ sheet.sheetNumber }}
          </option>
        </select>
        <select v-model="form.materialId" class="border p-2 rounded">
          <option value="">Select Material</option>
          <option v-for="mat in materials" :key="mat.id" :value="mat.id">
            {{ mat.name }}
          </option>
        </select>
        <input v-model="form.code" placeholder="Code" class="border p-2 rounded" />
        <input v-model="form.name" placeholder="Name" class="border p-2 rounded" />
        <input v-model.number="form.quantity" type="number" placeholder="Quantity" class="border p-2 rounded" />
        <input v-model.number="form.sheetsRequired" type="number" placeholder="Sheets Required (optional)" class="border p-2 rounded" />
        <label class="flex items-center gap-2">
          <input v-model="form.isPrecut" type="checkbox" />
          <span>Is Precut (auto-creates SEYPA montir)</span>
        </label>
        <textarea v-model="form.notes" placeholder="Notes" class="border p-2 rounded"></textarea>

        <div class="border-t pt-3">
          <div class="flex justify-between items-center mb-2">
            <h3 class="font-semibold">Tasks</h3>
            <button @click="addTask" type="button" class="text-sm text-blue-600">Add Task</button>
          </div>
          <div v-for="(task, i) in form.tasks" :key="i" class="bg-gray-50 p-3 rounded mb-2">
            <div class="grid grid-cols-3 gap-2">
              <select v-model="task.processType" class="border p-2 rounded">
                <option>PRINT</option>
                <option>CUT</option>
                <option>PRECUT</option>
              </select>
              <input v-model.number="task.quantity" type="number" placeholder="Quantity" class="border p-2 rounded" />
              <input v-model="task.quantityUnit" placeholder="Unit" class="border p-2 rounded" />
            </div>
            <button v-if="form.tasks.length > 1" @click="removeTask(i)" type="button" class="text-sm text-red-600 mt-1">Remove</button>
          </div>
        </div>

        <button @click="createMontir" class="px-4 py-2 bg-blue-600 text-white rounded">Create</button>
      </div>
    </div>

    <div class="grid gap-4">
      <div v-for="montir in montirs" :key="montir.id" class="bg-white p-4 rounded border">
        <div class="flex justify-between items-start">
          <div>
            <h3 class="font-bold">{{ montir.code }} - {{ montir.name }}</h3>
            <p class="text-sm text-gray-600">Material: {{ montir.material?.name }}</p>
            <p class="text-sm">Quantity: {{ montir.quantity }}</p>
            <p v-if="montir.sheetsRequired" class="text-sm">Sheets: {{ montir.sheetsRequired }}</p>
            <p v-if="montir.isPrecut" class="text-sm text-blue-600">Precut</p>
            <p v-if="montir.notes" class="text-sm text-gray-500 mt-1">{{ montir.notes }}</p>
            <div v-if="montir.tasks" class="mt-2">
              <p class="text-xs font-semibold">Tasks:</p>
              <div v-for="task in montir.tasks" :key="task.id" class="text-xs ml-2">
                - {{ task.processType }}: {{ task.quantity }} {{ task.quantityUnit }}
              </div>
            </div>
          </div>
          <button @click="deleteMontir(montir.id)" class="text-red-600 text-sm">Delete</button>
        </div>
      </div>
    </div>
  </div>
</template>
