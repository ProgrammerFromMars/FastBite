<script setup>
import { ref, provide, computed, watch } from "vue";
import Navbar from "./components/Navbar.vue";

const theme = ref('light');   // глобальная тема
provide('theme', theme);      // предоставляем всем компонентам

const themeClass = computed(() =>
  theme.value === 'light'
    ? 'bg-gray-100 text-gray-900'
    : 'bg-gray-900 text-gray-100'
);
</script>

<template>
  <div :class="['min-h-screen transition-colors duration-300', themeClass]">
    <Navbar />
    <router-view />
  </div>
</template>
