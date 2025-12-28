<template>
  <div :class="['p-6 flex flex-col transition-colors duration-300 h-full', isDark ? 'bg-gray-900 text-gray-100' : 'bg-white text-gray-900']">

    <!-- Header -->
    <header class="mb-6">
      <h2 class="text-3xl font-bold">{{ t('dashboard') }}</h2>
    </header>

    <!-- Main -->
    <main class="flex-1 overflow-auto">

      <!-- Loading -->
      <div v-if="loading" class="space-y-4" aria-live="polite">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div v-for="n in 3" :key="n" class="p-5 rounded-2xl bg-gray-200 dark:bg-gray-700 animate-pulse h-28 shadow-sm"></div>
        </div>
        <div class="p-5 rounded-2xl bg-gray-200 dark:bg-gray-700 animate-pulse h-24 mt-4 shadow-sm"></div>
        <div class="p-5 rounded-2xl bg-gray-200 dark:bg-gray-700 animate-pulse h-32 mt-4 shadow-sm"></div>
      </div>

      <!-- Stats -->
      <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-4">

        <!-- Top cards -->
        <div class="flex gap-4 col-span-1 md:col-span-3">
          <div
            v-for="card in topCards"
            :key="card.title"
            class="stat-card shadow-md hover:shadow-lg transition-all"
            :class="isDark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'"
            id="cards"
          >
            <h3 class="text-lg font-semibold mb-2" :class="isDark ? 'text-gray-300' : 'text-gray-600'">{{ card.title }}</h3>
            <p class="text-2xl font-bold">{{ card.value }}</p>
          </div>
        </div>

        <!-- Orders summary -->
        <div
          class="p-6 rounded-2xl shadow-md hover:shadow-lg col-span-1 md:col-span-3 flex flex-wrap justify-around gap-6 mt-4 transition-all hover:-translate-y-1"
          :class="isDark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'"
        >
          <div v-for="order in ordersSummary" :key="order.title" class="text-center min-w-[120px]">
            <p :class="isDark ? 'text-gray-400' : 'text-gray-500'">{{ order.title }}</p>
            <p :class="order.color + ' text-xl font-bold'">{{ order.value }}</p>
          </div>
        </div>

        <!-- Revenue -->
        <div
          class="p-6 rounded-2xl shadow-md hover:shadow-lg col-span-1 md:col-span-3 text-center mt-4 transition-all hover:-translate-y-1"
          :class="isDark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'"
        >
          <h3 class="text-lg font-semibold mb-2" :class="isDark ? 'text-gray-300' : 'text-gray-600'">💰 {{ t('revenue') }}</h3>
          <p class="text-3xl font-bold text-green-700 dark:text-green-400">{{ revenueFormatted }}</p>
        </div>
      </div>

      <!-- Error -->
      <div v-if="error" class="mt-4 text-red-600 dark:text-red-400 text-center">
        {{ t('loadError') }}
      </div>

    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import { useAppStore } from '../store/useAppStore'

const store = useAppStore()
const isDark = computed(() => store.theme === 'dark')

const stats = ref({
  totalProducts: 0,
  totalUsers: 0,
  totalTasks: 0,
  totalOrders: 0,
  orderStatuses: { new: 0, inProgress: 0, done: 0 },
  totalRevenue: 0,
})

const loading = ref(true)
const error = ref(false)

const messages = {
  ru: {
    dashboard: 'Панель управления',
    products: 'Товары',
    users: 'Пользователи',
    tasks: 'Задачи',
    totalOrders: 'Всего заказов',
    newOrders: 'Новые',
    inProgress: 'В работе',
    done: 'Завершённые',
    revenue: 'Выручка',
    loadError: 'Не удалось загрузить статистику. Попробуйте позже.',
  },
  en: {
    dashboard: 'Dashboard',
    products: 'Products',
    users: 'Users',
    tasks: 'Tasks',
    totalOrders: 'Total Orders',
    newOrders: 'New',
    inProgress: 'In Progress',
    done: 'Done',
    revenue: 'Revenue',
    loadError: "Couldn't load stats. Try again later.",
  },
  uz: {
    dashboard: 'Dashboard',
    products: 'Mahsulotlar',
    users: 'Foydalanuvchilar',
    tasks: 'Vazifalar',
    totalOrders: 'Jami buyurtmalar',
    newOrders: 'Yangi',
    inProgress: 'Jarayonda',
    done: 'Tugatildi',
    revenue: 'Daromad',
    loadError: 'Statistika yuklanmadi. Keyinroq urinib ko‘ring.',
  },
}

const t = (key) => messages[store.lang]?.[key] || key

const revenueFormatted = computed(() => {
  const value = Number(stats.value.totalRevenue || 0)
  const locale = store.lang === 'ru' || store.lang === 'uz' ? 'ru-RU' : 'en-US'
  return new Intl.NumberFormat(locale).format(value) + ' сум'
})

const topCards = computed(() => [
  { title: t('products'), value: stats.value.totalProducts },
  { title: t('users'), value: stats.value.totalUsers },
  { title: t('tasks'), value: stats.value.totalTasks },
])

const ordersSummary = computed(() => [
  { title: t('totalOrders'), value: stats.value.totalOrders, color: 'text-blue-600 dark:text-blue-500' },
  { title: t('newOrders'), value: stats.value.orderStatuses.new, color: 'text-red-600 dark:text-red-500' },
  { title: t('inProgress'), value: stats.value.orderStatuses.inProgress, color: 'text-yellow-600 dark:text-yellow-500' },
  { title: t('done'), value: stats.value.orderStatuses.done, color: 'text-green-700 dark:text-green-500' },
])

onMounted(async () => {
  loading.value = true
  error.value = false
  try {
    const res = await axios.get('http://localhost:3000/api/stats')
    if (res?.data) stats.value = { ...stats.value, ...res.data }
  } catch (e) {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.stat-card {
  padding: 1.5rem;
  border-radius: 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  height: 7rem;
  transition: all 0.25s ease;
}
.stat-card:hover {
  transform: translateY(-4px);
}
</style>
