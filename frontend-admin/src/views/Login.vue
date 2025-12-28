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
        <h1 class="text-3xl font-bold mb-2">
          {{ t('login_title') }}
        </h1>
        <p class="text-sm" :class="isDark ? 'text-gray-400' : 'text-gray-600'">
          {{ t('login_subtitle') }}
        </p>
      </header>

      <form @submit.prevent="handleLogin" class="space-y-6">
        <div>
          <label for="username" class="block text-sm font-medium mb-2">{{ t('username_label') }}</label>
          <input
            id="username"
            v-model="credentials.username"
            type="text"
            required
            :placeholder="t('username_placeholder')"
            class="w-full px-4 py-2 border rounded-xl focus:ring-blue-500 focus:border-blue-500 transition duration-150"
            :class="isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-gray-50 border-gray-300'"
          />
        </div>

        <div>
          <label for="password" class="block text-sm font-medium mb-2">{{ t('password_label') }}</label>
          <input
            id="password"
            v-model="credentials.password"
            type="password"
            required
            :placeholder="t('password_placeholder')"
            class="w-full px-4 py-2 border rounded-xl focus:ring-blue-500 focus:border-blue-500 transition duration-150"
            :class="isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-gray-50 border-gray-300'"
          />
        </div>
        
        <div v-if="loginError" class="p-3 rounded-lg bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 text-sm">
          {{ loginError }}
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
          {{ loading ? t('loading') : t('login_button') }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
// import axios from 'axios' // ❌ Больше не нужен
import { useAppStore } from '../store/useAppStore' 

const router = useRouter()
const store = useAppStore()

const isDark = computed(() => store.theme === 'dark')

const credentials = ref({
  username: '',
  password: ''
})

const loading = ref(false)
const loginError = ref(null)

// --- Локализация (T-функция) ---
const messages = {
  ru: {
    login_title: 'Вход в систему',
    login_subtitle: 'Введите свои учетные данные для доступа к панели управления',
    username_label: 'Логин', 
    username_placeholder: 'admin', 
    password_label: 'Пароль',
    password_placeholder: '1234', 
    login_button: 'Войти',
    loading: 'Проверка...',
    error_message: 'Неверные учетные данные. Пожалуйста, проверьте свой логин и пароль.',
    // network_error: 'Ошибка сети. Проверьте подключение.' // ❌ Не нужен
  },
  en: {
    login_title: 'Sign In',
    login_subtitle: 'Enter your credentials to access the dashboard',
    username_label: 'Username', 
    username_placeholder: 'admin', 
    password_label: 'Password',
    password_placeholder: '1234',
    login_button: 'Log In',
    loading: 'Checking...',
    error_message: 'Invalid credentials. Please check your username and password.',
    // network_error: 'Network error. Check your connection.' // ❌ Не нужен
  },
}

const t = (key) => messages[store.lang]?.[key] || messages.ru[key] || key

// --- Логика Аутентификации (ИМИТАЦИЯ) ---
const handleLogin = async () => {
  loginError.value = null
  loading.value = true

  // Имитация задержки сети (1 секунда)
  await new Promise(resolve => setTimeout(resolve, 1000)); 

  // 🎯 Фиксированные данные для проверки
  const MOCK_USERNAME = 'admin';
  const MOCK_PASSWORD = '1234';

  try {
    if (credentials.value.username === MOCK_USERNAME && credentials.value.password === MOCK_PASSWORD) {
      // ✅ Успешный вход
      const mockToken = btoa(MOCK_USERNAME + ':' + MOCK_PASSWORD); // Имитация токена
      localStorage.setItem('authToken', mockToken);
      
      // Перенаправление на Dashboard
      router.push({ name: 'Dashboard' }); 
      
    } else {
      // ❌ Неверные данные
      loginError.value = t('error_message');
    }

  } catch (e) {
    // В мокированном коде эта ветка не сработает, но оставлена для структуры
    loginError.value = "Произошла внутренняя ошибка приложения."; 
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
/* Стили остаются прежними */
</style>
