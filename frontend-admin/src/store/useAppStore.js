import { defineStore } from "pinia";
import { ref, watch } from "vue";

const THEME_STORAGE_KEY = "app-theme";
const LANG_STORAGE_KEY = "app-lang";

export const useAppStore = defineStore("app", () => {
  // Установка "light" по умолчанию, если в localStorage ничего нет
  const theme = ref(localStorage.getItem(THEME_STORAGE_KEY) || "light");
  const lang = ref(localStorage.getItem(LANG_STORAGE_KEY) || "ru");

  const applyAndSaveTheme = (newTheme) => {
    const html = document.documentElement;
    
    // Управление классом 'dark' на html-элементе
    if (newTheme === "dark") {
      html.classList.add("dark");
    } else {
      html.classList.remove("dark");
    }
    
    localStorage.setItem(THEME_STORAGE_KEY, newTheme);
  };
  
  // Применение темы немедленно при запуске и при ее изменении
  watch(theme, applyAndSaveTheme, { 
    immediate: true 
  });
  
  watch(lang, (newLang) => {
    localStorage.setItem(LANG_STORAGE_KEY, newLang);
  });
  
  return { 
    lang, 
    theme,
    toggleTheme: () => {
        theme.value = theme.value === 'light' ? 'dark' : 'light';
    }
  };
});