import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/projects',
    },
    {
      path: '/projects',
      name: 'projects',
      component: () => import('../views/ProjectsView.vue'),
    },
    {
      path: '/projects/:id',
      name: 'project-detail',
      component: () => import('../views/ProjectDetailView.vue'),
    },
    {
      path: '/production-sheets/:id',
      name: 'production-sheet',
      component: () => import('../views/ProductionSheetView.vue'),
    },
    {
      path: '/machines',
      name: 'machines',
      component: () => import('../views/MachinesView.vue'),
    },
    {
      path: '/materials',
      name: 'materials',
      component: () => import('../views/MaterialsView.vue'),
    },
    {
      path: '/schedule/print',
      name: 'schedule-print',
      component: () => import('../views/SchedulePrintView.vue'),
    },
    {
      path: '/schedule/cut',
      name: 'schedule-cut',
      component: () => import('../views/ScheduleCutView.vue'),
    },
    {
      path: '/schedule/precut',
      name: 'schedule-precut',
      component: () => import('../views/SchedulePrecutView.vue'),
    },
    {
      path: '/customers',
      name: 'customers',
      component: () => import('../views/CustomersView.vue'),
    }
  ],
});

export default router;
