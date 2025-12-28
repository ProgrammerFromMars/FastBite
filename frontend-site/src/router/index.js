// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'

import Home from '@/pages/Home.vue'
import About from '@/pages/About.vue'
import Menu from '@/pages/Menu.vue'

const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/about', name: 'About', component: About },
  { path: '/menu', name: 'Menu', component: Menu },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
