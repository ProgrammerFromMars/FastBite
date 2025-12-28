import { createRouter, createWebHistory } from 'vue-router'

// Импортируем компоненты
import MainLayout from '../views/MainLayout.vue'
import Login from '../views/Login.vue'
import Dashboard from '../views/Dashboard.vue'
import Analytics from '../views/Analytics.vue'
import Products from '../views/Products.vue'
import Settings from '../views/Settings.vue'
import Users from '../views/Users.vue'

// Определяем маршруты
const routes = [
    // 1. Маршрут БЕЗ МАКЕТА (Login)
    { 
        path: '/login', 
        name: 'Login',
        component: Login,
        meta: { requiresAuth: false } // Вход не требуется
    },

    // 2. Маршрут С МАКЕТОМ (MainLayout)
    { 
        path: '/',
        component: MainLayout, // Содержит Navbar и Sidebar
        meta: { requiresAuth: true }, // Все дочерние маршруты защищены
        children: [
            { path: '', name: 'Dashboard', component: Dashboard },
            { path: 'analytics', name: 'Analytics', component: Analytics },
            { path: 'products', name: 'Products', component: Products },
            { path: 'settings', name: 'Settings', component: Settings },
            { path: 'users', name: 'Users', component: Users },
        ]
    },

    // 3. Необязательный маршрут 404
    // { path: '/:catchAll(.*)', redirect: '/' }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 🛡️ Навигационный хук (Navigation Guard)
router.beforeEach((to, from, next) => {
    const isAuthenticated = localStorage.getItem('authToken') != null

    if (to.name === 'Login') {
        // При заходе на Login всегда выходим
        localStorage.removeItem('authToken')
        next()
    } else if (to.meta.requiresAuth && !isAuthenticated) {
        // Защищенные маршруты требуют аутентификации
        next({ name: 'Login' })
    } else {
        // Разрешаем переход
        next()
    }
})

export default router
