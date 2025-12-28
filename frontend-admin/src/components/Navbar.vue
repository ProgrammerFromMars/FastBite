<template>
  <header 
    class="sticky top-0 z-50 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 shadow-sm"
  >
    <div class="w-full flex items-center justify-between px-6 py-4">
      <RouterLink
        to="/"
        class="text-2xl font-extrabold text-amber-400 tracking-tight hover:opacity-80 transition"
      >
        🍔 FastBite <span class="text-gray-300 text-lg font-normal">Admin</span>
      </RouterLink>

      <div 
        class="relative flex items-center gap-3"
        ref="dropdownContainer" 
        :class="{ 'z-50': isDropdownOpen }"
      >
        <button
          @click="toggleDropdown"
          class="flex items-center gap-2 bg-gray-800 text-gray-100 px-3 py-1 rounded-full text-sm transition-colors hover:bg-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 focus:outline-none"
        >
          <span class="font-semibold">👤 Admin</span>
          <svg 
            :class="{'rotate-180': isDropdownOpen}"
            class="w-4 h-4 transition-transform duration-200"
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
          </svg>
        </button>

        <div 
          v-if="isDropdownOpen"
          class="absolute right-0 top-full mt-2 w-48 rounded-lg shadow-xl py-1 ring-1 ring-black ring-opacity-5 transition-opacity duration-150 origin-top-right"
          :class="isDark ? 'bg-gray-800' : 'bg-white'"
        >
          <button
            @click="logout"
            class="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            Exit
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
// Предположим, что у вас есть store для темы:
import { useAppStore } from '../store/useAppStore'; 

const router = useRouter();
const store = useAppStore();
const isDark = computed(() => store.theme === 'dark');

const isDropdownOpen = ref(false);
const dropdownContainer = ref(null); // Ссылка на контейнер Dropdown

const toggleDropdown = () => {
    isDropdownOpen.value = !isDropdownOpen.value;
};

const closeDropdown = () => {
    isDropdownOpen.value = false;
};

// ---------------------------
// 🛡️ Логика выхода (Logout)
// ---------------------------
const logout = () => {
    localStorage.removeItem('authToken');
    closeDropdown();
    router.push({ name: 'Login' });
};

// ---------------------------
// 🖱️ Обработчик клика вне элемента (Исправленный подход)
// ---------------------------
const handleClickOutside = (event) => {
    // Если контейнер существует и клик произошел вне контейнера, закрываем меню.
    if (dropdownContainer.value && !dropdownContainer.value.contains(event.target)) {
        closeDropdown();
    }
};

onMounted(() => {
    // Добавляем глобальный слушатель клика при монтировании
    document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
    // Удаляем глобальный слушатель при размонтировании
    document.removeEventListener('click', handleClickOutside);
});
</script>