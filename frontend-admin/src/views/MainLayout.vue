<template>
  <div class="flex flex-col min-h-screen">
    <Navbar />

    <div class="flex flex-1">
      <Sidebar />
      <main class="flex-1">
        <router-view /> 
      </main>
    </div>
  </div>
</template>

<script setup>
// ✅ ИСПРАВЛЕННЫЕ ПУТИ:
// '..' поднимает на один уровень выше (из 'src/views/' в 'src/')
import Navbar from '../components/Navbar.vue' 
import Sidebar from '../components/Sidebar.vue'
</script>