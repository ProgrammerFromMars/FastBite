import { createRouter, createWebHistory } from "vue-router";
import Login from "../pages/Login.vue";
import Orders from "../pages/Orders.vue";
import Stats from "../pages/Stats.vue";
import Livehack from "../pages/Livehack.vue"


const routes = [
  { path: "/", redirect: "/login" },
  { path: "/login", component: Login },
  {
    path: "/orders",
    component: Orders,
    meta: { requiresAuth: true },
  },
  {
    path: "/stats",
    component: Stats,
    meta: { requiresAuth: true },
  },
  {
    path: "/livehack",
    component: Livehack,
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const user = localStorage.getItem("user");
  if (to.meta.requiresAuth && !user) {
    next("/login");
  } else {
    next();
  }
});

export default router;
