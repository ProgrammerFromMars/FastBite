<template>
  <aside
    :class="[
      'w-64 flex flex-col shadow-lg transition-colors duration-300',
      isDark ? 'bg-gray-950 text-gray-200 border-r border-gray-700' : 'bg-white text-gray-900 border-r border-gray-200'
    ]"
  >
    <nav class="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
      <RouterLink
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        :title="t(item.nameKey)"
        :class="[
          'flex items-center px-4 py-3 rounded-xl transition-all duration-200 text-base font-medium',
          // Hover styles
          isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100',
          // Default text color
          isDark ? 'text-gray-300' : 'text-gray-700'
        ]"
        :active-class="[
          'shadow-inner',
          isDark ? 'bg-amber-600 text-white hover:bg-amber-700' : 'bg-indigo-600 text-gray-400 hover:bg-indigo-700'
        ]"
      >
        <span class="mr-3 text-lg">{{ item.icon }}</span>
        {{ t(item.nameKey) }}
      </RouterLink>
    </nav>

    <footer class="p-4 border-t text-sm" :class="isDark ? 'border-gray-700 text-gray-400' : 'border-gray-200 text-gray-500'">
      © 2025 FastBite
    </footer>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useAppStore } from "../store/useAppStore";

const store = useAppStore();
const isDark = computed(() => store.theme === 'dark');

// Структура меню с ключами для перевода и иконками
const menuItems = [
  { nameKey: 'dashboard', path: '/', icon: '🏠' },
  { nameKey: 'analytics', path: '/analytics', icon: '📈' },
  { nameKey: 'products', path: '/products', icon: '📦' },
  { nameKey: 'users', path: '/users', icon: '👥' },
  { nameKey: 'settings', path: '/settings', icon: '⚙️' },
];

// Переводы для меню
const messages = {
  ru: {
    dashboard: 'Панель управления',
    analytics: 'Аналитика',
    products: 'Товары',
    settings: 'Настройки',
    users: 'Сотрудники',
  },
  en: {
    dashboard: 'Dashboard',
    analytics: 'Analytics',
    products: 'Products',
    settings: 'Settings',
    users: 'Users',
  },
  uz: {
    dashboard: 'Dashboard',
    analytics: 'Tahlil',
    products: 'Mahsulotlar',
    settings: 'Sozlamalar',
    users: 'Foydalanuvchilar',
  },
};

const t = (key) => messages[store.lang]?.[key] || key;
</script>