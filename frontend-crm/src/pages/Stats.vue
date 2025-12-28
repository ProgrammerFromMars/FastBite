<template>
  <div class="stats-page p-6">
    <!-- Заголовок -->
    <h1 :class="[titleClass, 'text-2xl font-bold mb-6']">
      {{ t('yourStats') }}
    </h1>

    <!-- Таблица -->
    <div v-if="!loading && user" class="overflow-x-auto">
      <table :class="tableClass" role="table" aria-label="User stats">
        <thead>
          <tr>
            <th
              v-for="header in headers"
              :key="header.key"
              :class="headerClass"
              scope="col"
            >
              {{ t(header.label) }}
            </th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="row in rows"
            :key="row.status"
            :class="rowBorderClass"
          >
            <td :class="cellClass">{{ t(row.label) }}</td>
            <td :class="cellBoldClass">{{ row.count }}</td>
            <td :class="cellBoldClass">{{ formatCurrency(row.sum) }}</td>
            <td :class="cellBoldClass">{{ formatCurrency(row.sum * 0.1) }}</td>
          </tr>

          <!-- Итоговая строка -->
          <tr :class="footerRowClass">
            <td :class="cellClass">{{ t('done') }} (%)</td>
            <td :class="cellClass">{{ completionPercent }}%</td>
            <td :class="cellClass">{{ formatCurrency(sumTotal) }}</td>
            <td :class="cellClass">-</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Сообщение загрузки / логина -->
    <div v-else :class="[loadingClass, 'text-center mt-10']">
      {{ loading ? t('loading') : t('pleaseLogin') }}
    </div>
  </div>
</template>

<script setup>
/*
  Полностью проверённый компонент Stats.vue.
  Требует, чтобы в App.vue был provide('theme', theme).
  theme can be a ref or a plain string; здесь мы корректно обрабатываем оба варианта.
*/

import { ref, computed, onMounted, inject, isRef } from 'vue'
import axios from 'axios'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

// Получаем глобальную тему; если не предоставлена — по умолчанию 'light'
const injectedTheme = inject('theme', ref('light'))
const theme = computed(() => (isRef(injectedTheme) ? injectedTheme.value : injectedTheme))

// Данные
const orders = ref([])
const user = ref(null)
const loading = ref(true)

// Фильтрация заказов
const newOrders = computed(() => orders.value.filter(o => o && o.status === 'new'))
const inProgressOrders = computed(() => orders.value.filter(o => o && o.status === 'inProgress'))
const doneOrders = computed(() => orders.value.filter(o => o && o.status === 'done'))

// Подсчёты
const countNew = computed(() => newOrders.value.length)
const countInProgress = computed(() => inProgressOrders.value.length)
const countDone = computed(() => doneOrders.value.length)
const countTotal = computed(() => countNew.value + countInProgress.value + countDone.value)

// Суммы (без NaN)
const sumNew = computed(() => newOrders.value.reduce((s, o) => s + (Number(o?.total) || 0), 0))
const sumInProgress = computed(() => inProgressOrders.value.reduce((s, o) => s + (Number(o?.total) || 0), 0))
const sumDone = computed(() => doneOrders.value.reduce((s, o) => s + (Number(o?.total) || 0), 0))
const sumTotal = computed(() => sumNew.value + sumInProgress.value + sumDone.value)

// Процент выполнения
const completionPercent = computed(() =>
  countTotal.value === 0 ? 0 : Math.round((countDone.value / countTotal.value) * 100)
)

// Форматирование суммы (защищаем от NaN)
const formatCurrency = (v) => {
  const n = Number(v) || 0
  return new Intl.NumberFormat('uz-UZ').format(Math.round(n)) + ' сум'
}

// Данные для таблицы (упрощает шаблон)
const rows = computed(() => [
  { status: 'new', label: 'newOrders', count: countNew.value, sum: sumNew.value },
  { status: 'inProgress', label: 'inProgress', count: countInProgress.value, sum: sumInProgress.value },
  { status: 'done', label: 'done', count: countDone.value, sum: sumDone.value }
])

const headers = [
  { key: 'status', label: 'status' },
  { key: 'count', label: 'orderCount' },
  { key: 'sum', label: 'orderSum' },
  { key: 'ten', label: 'tenPercent' }
]

// --- Классы, вычисляемые один раз (чтобы не дублировать тернарники в шаблоне) ---
const isLight = computed(() => theme.value === 'light')

const tableClass = computed(() => [
  'min-w-full rounded-xl shadow transition-colors duration-300',
  isLight.value ? 'bg-white text-gray-900' : 'bg-gray-800 text-gray-100'
])

const headerClass = computed(() => [
  isLight.value ? 'bg-gray-200 text-gray-900' : 'bg-gray-700 text-gray-100',
  'py-3 px-6 text-left'
].join(' '))

const rowBorderClass = computed(() => (isLight.value ? 'border-b border-gray-200' : 'border-b border-gray-700'))

const cellClass = computed(() => (isLight.value ? 'text-gray-900 py-3 px-6' : 'text-gray-100 py-3 px-6'))
const cellBoldClass = computed(() => (isLight.value ? 'text-gray-900 font-bold py-3 px-6' : 'text-gray-100 font-bold py-3 px-6'))

const footerRowClass = computed(() => (isLight.value ? 'bg-gray-100 font-semibold' : 'bg-gray-700 font-semibold'))

const titleClass = computed(() => (isLight.value ? 'text-gray-900' : 'text-gray-100'))
const loadingClass = computed(() => (isLight.value ? 'text-gray-500' : 'text-gray-400'))

// --- Загрузка данных ---
onMounted(async () => {
  try {
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      user.value = JSON.parse(savedUser)
      // Загружаем только если есть user.id
      if (user.value && user.value.id) {
        await loadOrders()
      } else {
        // нет id — не запрашиваем
        orders.value = []
      }
    }
  } catch (err) {
    console.error('Stats: error during mount', err)
  } finally {
    loading.value = false
  }
})

async function loadOrders() {
  try {
    const res = await axios.get('http://localhost:3000/orders')
    // Защита на случай, если res.data не массив
    const data = Array.isArray(res.data) ? res.data : []
    orders.value = data.filter(o => o && o.assignedUserId === user.value.id)
  } catch (err) {
    console.error('Error loading orders:', err)
    orders.value = []
  }
}
</script>

<style scoped>
.stats-page { min-height: 80vh; }
/* Используем Tailwind-классы для бордюров и цвета, убрал статичный hex в CSS */
table { border-collapse: collapse; transition: background-color 0.3s, color 0.3s; }
/* th/td стили заданы классами в шаблоне (py-3 px-6 и пр.) */
</style>
