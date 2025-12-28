<template>
  <div
    class="flex items-center justify-center min-h-screen p-4 transition-colors duration-300"
    :class="isDark ? 'bg-gray-900' : 'bg-gray-100'"
  >
    <div
      class="w-full max-w-md p-8 rounded-2xl shadow-xl transition-all duration-300 transform hover:scale-[1.01]"
      :class="isDark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'"
    >
      <header class="mb-8 text-center">
        <h1 class="text-3xl font-bold mb-2">Вход в систему</h1>
        <p class="text-sm" :class="isDark ? 'text-gray-400' : 'text-gray-600'">
          Введите учетные данные
        </p>
      </header>

      <form @submit.prevent="handleLogin" class="space-y-6">
        <div>
          <label for="username" class="block text-sm font-medium mb-2">Логин</label>
          <input
            id="username"
            v-model="login"
            type="text"
            required
            placeholder="Введите логин"
            class="w-full px-4 py-2 border rounded-xl focus:ring-blue-500 focus:border-blue-500 transition"
            :class="isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-gray-50 border-gray-300'"
          />
        </div>

        <div>
          <label for="password" class="block text-sm font-medium mb-2">Пароль</label>
          <input
            id="password"
            v-model="password"
            type="password"
            required
            placeholder="Введите пароль"
            class="w-full px-4 py-2 border rounded-xl focus:ring-blue-500 focus:border-blue-500 transition"
            :class="isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-gray-50 border-gray-300'"
          />
        </div>

        <div v-if="error" class="p-3 rounded-lg bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 text-sm">
          {{ error }}
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-3 px-4 rounded-xl font-semibold transition-colors duration-200 focus:outline-none focus:ring-4 focus:ring-opacity-50"
          :class="[
            loading
              ? 'bg-blue-400 dark:bg-blue-600 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white focus:ring-blue-500',
          ]"
        >
          {{ loading ? "Проверка..." : "Войти" }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, inject, computed } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";

// router
const router = useRouter();

// theme inject (как в твоём проекте)
const theme = inject("theme");
const isDark = computed(() => theme?.value === "dark");

// данные формы
const login = ref("");
const password = ref("");

// состояния
const error = ref("");
const loading = ref(false);

// логика входа (точно как в первом коде)
const handleLogin = async () => {
  error.value = "";
  loading.value = true;

  try {
    const res = await axios.get("http://localhost:3000/users");
    const users = res.data;

    const user = users.find(
      (u) => u.login === login.value && u.password === password.value
    );

    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
      router.push("/orders");
    } else {
      error.value = "Неверный логин или пароль!";
    }
  } catch (err) {
    console.error(err);
    error.value = "Ошибка подключения к серверу!";
  }

  loading.value = false;
};
</script>

<style scoped>
/* Стили не нужны, всё на Tailwind */
</style>
