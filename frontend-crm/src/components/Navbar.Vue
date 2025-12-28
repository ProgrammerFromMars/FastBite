<template>
  <header 
    class="sticky top-0 z-50 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md 
           border-b border-gray-200 dark:border-gray-700 shadow-sm"
  >
    <div class="w-full flex items-center justify-between px-6 py-[14px]">

      <!-- Лого -->
      <RouterLink
        to="/"
        class="text-2xl font-extrabold text-amber-400 tracking-tight hover:opacity-80 transition"
      >
        🍔 FastBite <span class="text-gray-300 text-lg font-normal">CRM</span>
      </RouterLink>

      <!-- Меню -->
      <nav class="flex items-center gap-6">

        <RouterLink 
          to="/orders"
          class="text-gray-700 dark:text-gray-200 hover:text-amber-400 transition"
          active-class="font-semibold text-amber-400"
        >
          {{ t("orders") }}
        </RouterLink>

        <RouterLink 
          to="/stats"
          class="text-gray-700 dark:text-gray-200 hover:text-amber-400 transition"
          active-class="font-semibold text-amber-400"
        >
          {{ t("stats") }}
        </RouterLink>

        <RouterLink 
          to="/liveHack"
          class="text-gray-700 dark:text-gray-200 hover:text-amber-400 transition"
          active-class="font-semibold text-amber-400"
        >
          {{ t("liveHack") }}
        </RouterLink>

        <!-- Тема -->
        <button
          @click="toggleTheme"
          class="px-3 py-2 rounded-full bg-gray-800 dark:bg-gray-700 text-gray-100 text-sm 
                 hover:bg-gray-700 dark:hover:bg-gray-600 transition"
        >
          {{ theme.value === "light" ? "🌙 Dark" : "☀️ Light" }}
        </button>

        <!-- Language -->
        <select 
          v-model="lang"
          @change="changeLang"
          class="border rounded-lg p-1 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200"
        >
          <option value="ru">RU</option>
          <option value="uz">UZ</option>
          <option value="en">EN</option>
        </select>

        <!-- User Dropdown -->
        <div class="relative" ref="dropdownContainer">
          <button
            @click="toggleDropdown"
            class="flex items-center gap-2 bg-gray-800 dark:bg-gray-700 text-gray-100 px-3 py-1 rounded-full text-sm hover:bg-gray-700 dark:hover:bg-gray-600 transition"
          >
            <span class="font-semibold">
              {{ user ? user.firstName + ' ' + user.lastName : "User" }}
            </span>
            <svg 
              :class="{ 'rotate-180': isDropdownOpen }"
              class="w-4 h-4 transition-transform duration-200"
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M19 9l-7 7-7-7"></path>
            </svg>
          </button>

          <div
            v-if="isDropdownOpen"
            class="absolute right-0 mt-2 w-48 rounded-lg shadow-xl py-1 bg-white dark:bg-gray-800 ring-1 ring-black ring-opacity-5"
          >
            <button
              @click="logout"
              class="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            >
              {{ t("logout") }}
            </button>
          </div>
        </div>

      </nav>
    </div>
  </header>
</template>


<script setup>
import { ref, onMounted, onUnmounted, inject } from "vue";
import { RouterLink, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";

const router = useRouter();

// i18n
const { locale, t } = useI18n();
const lang = ref(locale.value);

// theme inject
const theme = inject("theme");

// dropdown
const isDropdownOpen = ref(false);
const dropdownContainer = ref(null);

const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value;
};

const handleClickOutside = (e) => {
  if (dropdownContainer.value && !dropdownContainer.value.contains(e.target)) {
    isDropdownOpen.value = false;
  }
};

onMounted(() => document.addEventListener("click", handleClickOutside));
onUnmounted(() => document.removeEventListener("click", handleClickOutside));

// language
const changeLang = () => {
  locale.value = lang.value;
  localStorage.setItem("lang", lang.value);
};

// theme
const toggleTheme = () => {
  theme.value = theme.value === "light" ? "dark" : "light";
};

// user
const user = ref(null);
onMounted(() => {
  const saved = localStorage.getItem("user");
  if (saved) {
    try {
      user.value = JSON.parse(saved);
    } catch {
      localStorage.removeItem("user");
    }
  }
});

// logout
const logout = () => {
  localStorage.removeItem("user");
  localStorage.removeItem("crm_token");
  router.push("/login");
};
</script>
