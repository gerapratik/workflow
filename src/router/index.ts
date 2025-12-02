import { createRouter, createWebHistory } from 'vue-router'
import WorkflowView from '../views/WorkflowView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'workflow',
      component: WorkflowView,
    },
  ],
})

export default router
