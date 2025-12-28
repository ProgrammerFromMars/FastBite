<template>
  <header
    class="sticky top-0 z-50 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 shadow-sm"
  >
    <div class="container mx-auto flex items-center justify-between px-6 py-3">
      <router-link
        to="/"
        class="text-2xl font-extrabold text-amber-600 dark:text-amber-400 tracking-tight hover:opacity-80 transition"
      >
        🍔 FastBite
      </router-link>

      <nav class="md:flex items-center gap-8 font-medium">
        <router-link
          v-for="(link, i) in links"
          :key="i"
          :to="link.to"
          class="text-gray-700 dark:text-gray-200 hover:text-amber-500 dark:hover:text-amber-400 transition-colors"
          active-class="text-amber-500 dark:text-amber-400 font-semibold"
        >
          {{ t(link.name) }}
        </router-link>
      </nav>

      <div class="flex items-center gap-3">
        <!-- Переключатель языка -->
        <select
          v-model="store.lang"
          :class="[
            'border text-sm rounded-lg px-2 py-1 focus:outline-none transition',
            store.theme === 'dark'
              ? 'bg-gray-800 border-gray-700 text-gray-100 hover:border-amber-400'
              : 'bg-white border-gray-300 text-gray-700 hover:border-amber-400'
          ]"
        >
          <option value="ru">RU</option>
          <option value="uz">UZ</option>
          <option value="en">EN</option>
        </select>

        <!-- Переключатель темы -->
        <button
          @click="store.toggleTheme"
          class="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          :title="store.theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'"
        >
          <span v-if="store.theme === 'dark'">🌙</span>
          <span v-else>☀️</span>
        </button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { useAppStore } from '../store/useAppStore'

const store = useAppStore()

const links = [
  { name: 'home', to: '/' },
  { name: 'menu', to: '/menu' },
  { name: 'about', to: '/about' },
]

const messages = {
  ru: { home: 'Главная', menu: 'Меню', about: 'О нас' },
  uz: { home: 'Bosh sahifa', menu: 'Menyu', about: 'Biz haqimizda' },
  en: { home: 'Home', menu: 'Menu', about: 'About' },
}

const t = (key) => messages[store.lang][key] || key
</script>
