import { ref, watchEffect } from "vue";

// Глобальный ref, разделяемый между всеми компонентами, использующими useTheme
const isDark = ref(false); 

// --- Логика инициализации и применения темы ---

// Хелпер для применения темы к DOM и сохранения в localStorage
function applyTheme(value) {
  const isDarkMode = !!value;
  const root = document.documentElement;
  
  // 1. Применяем класс 'dark' (для Tailwind)
  root.classList.toggle("dark", isDarkMode);
  
  // 2. Применяем атрибут 'data-theme' (для пользовательского CSS)
  root.setAttribute("data-theme", isDarkMode ? "dark" : "light");
  
  // 3. Сохраняем в localStorage
  localStorage.setItem("theme", isDarkMode ? "dark" : "light");
}

// Инициализация: Загружаем сохраненную тему немедленно (до монтирования)
// Это помогает избежать "мигания" нестилизованного контента (FOUC).
(function initThemeImmediately() {
  const savedTheme = localStorage.getItem("theme");
  
  if (savedTheme) {
    isDark.value = savedTheme === "dark";
  } else {
    // Если тема не сохранена, используем системные настройки пользователя
    isDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  
  // Применяем начальное состояние
  applyTheme(isDark.value);
})();

// --- Composable (Хук) ---

export function useTheme() {
  
  // Watcher: Следит за isDark и автоматически вызывает applyTheme при любом изменении
  // Это делает toggleTheme чистым и простым.
  watchEffect(() => {
    applyTheme(isDark.value);
  });

  const toggleTheme = () => {
    // Просто меняем состояние, watchEffect делает всю остальную работу
    isDark.value = !isDark.value;
  };

  return {
    isDark,
    toggleTheme,
    // applyTheme не экспортируется, так как DOM-логика управляется через watchEffect
  };
}