<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { customersApi } from '../services/api'

const customers = ref<any[]>([])
const error = ref('')
const showForm = ref(false)
const form = ref({
  name: '',
  email: '',
  phone: ''
})

async function loadData() {
  try {
    customers.value = await customersApi.getAll()
  } catch (e: any) {
    error.value = e.message
  }
}

async function createCustomer() {
  try {
    await customersApi.create(form.value)
    showForm.value = false
    form.value = { name: '', email: '', phone: '' }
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
      <h1 class="text-2xl font-bold">Customers</h1>
      <button @click="showForm = !showForm" class="px-4 py-2 bg-blue-600 text-white rounded">
        {{ showForm ? 'Cancel' : 'New Customer' }}
      </button>
    </div>

    <div v-if="error" class="bg-red-100 text-red-700 p-3 rounded mb-4">{{ error }}</div>

    <div v-if="showForm" class="bg-white p-4 rounded border mb-4">
      <h2 class="font-bold mb-3">Create Customer</h2>
      <div class="grid gap-3">
        <input v-model="form.name" placeholder="Name" class="border p-2 rounded" />
        <input v-model="form.email" type="email" placeholder="Email (optional)" class="border p-2 rounded" />
        <input v-model="form.phone" placeholder="Phone (optional)" class="border p-2 rounded" />
        <button @click="createCustomer" class="px-4 py-2 bg-blue-600 text-white rounded">Create</button>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-4">
      <div v-for="customer in customers" :key="customer.id" class="bg-white p-4 rounded border">
        <h3 class="font-bold">{{ customer.name }}</h3>
        <p v-if="customer.email" class="text-sm text-gray-600">{{ customer.email }}</p>
        <p v-if="customer.phone" class="text-sm text-gray-600">{{ customer.phone }}</p>
      </div>
    </div>
  </div>
</template>
