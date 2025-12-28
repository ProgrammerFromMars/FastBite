<template>
  <div :class="['p-6 flex flex-col transition-colors duration-300 h-full', isDark ? 'bg-gray-900 text-gray-100' : 'bg-white text-gray-900']">

    <header class="mb-6">
      <h2 class="text-3xl font-bold">{{ t('settings') }}</h2>
    </header>

    <main class="flex-1 overflow-auto space-y-8">

      <div
        class="p-6 rounded-2xl shadow-md transition-all hover:-translate-y-1"
        :class="isDark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'"
      >
        <h3 class="text-xl font-semibold mb-4" :class="isDark ? 'text-gray-300' : 'text-gray-600'">
          {{ t('theme_title') }}
        </h3>
        <div class="flex space-x-4">
          <button
            @click="store.theme = 'light'"
            :class="{
              // Активный стиль: более яркий акцент
              'bg-amber-600 hover:bg-amber-700 text-white shadow-lg': store.theme === 'light',
              // Неактивный стиль: адаптирован к светлой/темной теме
              'bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-200': store.theme !== 'light'
            }"
            class="px-5 py-2 rounded-xl font-semibold transition-colors duration-200"
          >
            {{ t('light') }}
          </button>
          <button
            @click="store.theme = 'dark'"
            :class="{
              'bg-amber-600 hover:bg-amber-700 text-white shadow-lg': store.theme === 'dark',
              'bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-200': store.theme !== 'dark'
            }"
            class="px-5 py-2 rounded-xl font-semibold transition-colors duration-200"
          >
            {{ t('dark') }}
          </button>
        </div>
      </div>

      <div
        class="p-6 rounded-2xl shadow-md transition-all hover:-translate-y-1"
        :class="isDark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'"
      >
        <h3 class="text-xl font-semibold mb-4" :class="isDark ? 'text-gray-300' : 'text-gray-600'">
          {{ t('language_title') }}
        </h3>
        <div class="flex space-x-4 flex-wrap gap-y-3">
          <button
            @click="store.lang = 'ru'"
            :class="{
              // Активный стиль (другой цвет акцента)
              'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg': store.lang === 'ru',
              // Неактивный стиль
              'bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-200': store.lang !== 'ru'
            }"
            class="px-5 py-2 rounded-xl font-semibold transition-colors duration-200"
          >
            Русский
          </button>
          <button
            @click="store.lang = 'en'"
            :class="{
              'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg': store.lang === 'en',
              'bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-200': store.lang !== 'en'
            }"
            class="px-5 py-2 rounded-xl font-semibold transition-colors duration-200"
          >
            English
          </button>
          <button
            @click="store.lang = 'uz'"
            :class="{
              'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg': store.lang === 'uz',
              'bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-200': store.lang !== 'uz'
            }"
            class="px-5 py-2 rounded-xl font-semibold transition-colors duration-200"
          >
            Oʻzbekcha
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue' // Добавлен computed
import { useAppStore } from "../store/useAppStore";

const store = useAppStore();
const isDark = computed(() => store.theme === 'dark') // Добавлен isDark

// Переводы для настроек
const messages = {
  ru: {
    settings: "Настройки",
    theme_title: "Выбор Темы",
    language_title: "Выбор Языка",
    light: "Светлая",
    dark: "Тёмная",
  },
  en: {
    settings: "Settings",
    theme_title: "Theme Selection",
    language_title: "Language Selection",
    light: "Light",
    dark: "Dark",
  },
  uz: {
    settings: "Sozlamalar",
    theme_title: "Mavzu Tanlash",
    language_title: "Til Tanlash",
    light: "Yorugʻ",
    dark: "Qorongʻu",
  },
};

const t = (key) => messages[store.lang]?.[key] || key;
</script>