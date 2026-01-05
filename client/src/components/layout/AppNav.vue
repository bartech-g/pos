<template>
  <nav class="bg-white shadow">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between h-16">
        <div class="flex">
          <div class="flex-shrink-0 flex items-center">
            <h1 class="text-xl font-bold text-gray-900">Manufacturing Scheduler</h1>
          </div>
          <div class="hidden sm:ml-6 sm:flex sm:space-x-8">
            <RouterLink
              to="/projects"
              class="inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
              :class="isActive('/projects')"
            >
              Projects
            </RouterLink>
            <RouterLink
              to="/machines"
              class="inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
              :class="isActive('/machines')"
            >
              Machines
            </RouterLink>
            <RouterLink
              to="/materials"
              class="inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
              :class="isActive('/materials')"
            >
              Materials
            </RouterLink>
            <div class="relative group">
              <button
                class="inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                :class="isActive('/schedule')"
              >
                Schedules
                <svg class="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
              <div
                class="absolute left-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 hidden group-hover:block z-10"
              >
                <div class="py-1">
                  <RouterLink
                    to="/schedule/print"
                    class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Print Schedule
                  </RouterLink>
                  <RouterLink
                    to="/schedule/cut"
                    class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Cut Schedule
                  </RouterLink>
                  <RouterLink
                    to="/schedule/precut"
                    class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Precut Schedule
                  </RouterLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()

function isActive(path: string): string {
  const isPathActive = route.path.startsWith(path)
  return isPathActive
    ? 'border-blue-500 text-gray-900'
    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
}
</script>
