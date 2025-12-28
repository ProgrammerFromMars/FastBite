import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useAppStore = defineStore('app', () => {
  const theme = ref(localStorage.getItem('site-theme') || 'light')
  const lang = ref(localStorage.getItem('site-lang') || 'ru')

  watch(theme, (v) => {
    document.documentElement.classList.toggle('dark', v === 'dark')
    localStorage.setItem('site-theme', v)
  }, { immediate: true })

  watch(lang, (v) => {
    localStorage.setItem('site-lang', v)
  }, { immediate: true })

  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  return { theme, lang, toggleTheme }
})
