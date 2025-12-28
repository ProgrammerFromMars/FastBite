<template>
  <div :class="['p-6 min-h-screen transition-colors duration-300', isDark ? 'bg-gray-900 text-gray-100' : 'bg-gray-100 text-gray-900']">
    
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-3xl font-bold">🛍️ {{ t('productsTitle') }}</h1>
      <div class="flex gap-3 items-center">        
        <button @click="openAdd" class="px-4 py-2 rounded-xl bg-green-600 text-white hover:bg-green-700 transition">➕ {{ t('add') }}</button>
      </div>
    </div>

    <div class="flex flex-wrap gap-4 mb-6">
      <input
        v-model="search"
        :placeholder="t('searchPlaceholder')"
        class="px-3 py-2 rounded-xl border w-60"
        :class="isDark ? 'bg-gray-800 border-gray-700 text-gray-100' : 'bg-white'"
      />

      <select v-model="category" class="px-3 py-2 rounded-xl border" :class="isDark ? 'bg-gray-800 border-gray-700 text-gray-100' : 'bg-white'">
        <option value="">{{ t('allCategories') }}</option>
        <option v-for="c in categories" :key="c">{{ c }}</option>
      </select>

      <select v-model="sort" class="px-3 py-2 rounded-xl border" :class="isDark ? 'bg-gray-800 border-gray-700 text-gray-100' : 'bg-white'">
        <option value="">{{ t('sort') }}</option>
        <option value="asc">{{ t('priceAsc') }}</option>
        <option value="desc">{{ t('priceDesc') }}</option>
      </select>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="p in filtered"
        :key="p.id"
        class="rounded-2xl p-4 shadow hover:shadow-lg transition"
        :class="isDark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'"
      >
        <img v-if="p.imageUrl" :src="p.imageUrl" class="h-40 w-full object-cover rounded-xl mb-3" :alt="p.name" />
        <div v-else class="h-40 w-full rounded-xl flex items-center justify-center text-gray-500" :class="isDark ? 'bg-gray-700' : 'bg-gray-300'">
          {{ t('noPhoto') }}
        </div>

        <h2 class="text-xl font-semibold">{{ p.name }}</h2>
        <p class="text-sm opacity-70">{{ p.category }}</p>
        <p class="text-lg font-bold mt-2">{{ formatCurrency(p.price) }}</p>
        <p class="text-sm mt-1 opacity-80">{{ p.description }}</p>

        <div class="flex gap-3 mt-4">
          <button @click="openEdit(p)" :title="t('edit')" class="px-3 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700">✏️</button>
          <button @click="remove(p.id)" :title="t('delete')" class="px-3 py-1 rounded-lg bg-red-600 text-white hover:bg-red-700">🗑️</button>
        </div>
      </div>
    </div>

    <div v-if="modal" class="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div class="rounded-2xl p-6 w-full max-w-md shadow-lg" :class="isDark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'">
        <h2 class="text-2xl font-bold mb-4">{{ edit ? t('editProduct') : t('addProduct') }}</h2>

        <form @submit.prevent="save" class="space-y-4">
          <input type="file" @change="fileUpload" accept="image/*" class="block" :class="isDark ? 'text-gray-100' : 'text-gray-900'" />

          <input v-model="form.name" :placeholder="t('name')" class="w-full px-3 py-2 rounded-xl border" :class="isDark ? 'dark-input' : 'light-input'" />

          <select
            v-model="form.category"
            class="w-full px-3 py-2 rounded-xl border" :class="isDark ? 'dark-input' : 'light-input'"
          >
            <option value="">{{ t('selectCategory') }}</option>
            <option>Бургер</option>
            <option>Пицца</option>
            <option>Напитки</option>
            <option>Хот-дог</option>
          </select>

          <input v-model="form.price" type="number" :placeholder="t('price')" class="w-full px-3 py-2 rounded-xl border" :class="isDark ? 'dark-input' : 'light-input'" />

          <textarea v-model="form.description" rows="3" :placeholder="t('description')" class="w-full px-3 py-2 rounded-xl border" :class="isDark ? 'dark-input' : 'light-input'"></textarea>

          <div class="flex justify-end gap-3 mt-4">
            <button type="button" @click="modal = false" class="px-4 py-2 rounded-xl bg-gray-500 text-white hover:bg-gray-600">
              {{ t('cancel') }}
            </button>
            <button type="submit" class="px-4 py-2 rounded-xl bg-green-600 text-white hover:bg-green-700">
              {{ t('save') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAppStore } from '../store/useAppStore'

const store = useAppStore()
const isDark = computed(() => store.theme === 'dark')

// 💡 ЛОГИКА ПЕРЕКЛЮЧЕНИЯ ЯЗЫКА 💡
const currentLang = ref(store.lang || 'ru'); 

const setLang = (lang) => {
    currentLang.value = lang;
    store.lang = lang; // Предполагаем, что store.lang может быть изменено.
};
const isLangActive = (lang) => currentLang.value === lang;

// --- Переводы ---
const messages = {
    ru: {
        productsTitle: 'Товары',
        add: 'Добавить',
        searchPlaceholder: 'Поиск...',
        allCategories: 'Все категории',
        sort: 'Сортировка',
        priceAsc: 'Цена ↑',
        priceDesc: 'Цена ↓',
        noPhoto: 'Нет фото',
        edit: 'Редактировать',
        delete: 'Удалить',
        editProduct: 'Редактировать товар',
        addProduct: 'Добавить товар',
        name: 'Название',
        selectCategory: 'Выберите категорию',
        price: 'Цена',
        description: 'Описание',
        cancel: 'Отмена',
        save: 'Сохранить',
        confirmDelete: 'Удалить товар?',
    },
    en: {
        productsTitle: 'Products',
        add: 'Add',
        searchPlaceholder: 'Search...',
        allCategories: 'All Categories',
        sort: 'Sort',
        priceAsc: 'Price ↑',
        priceDesc: 'Price ↓',
        noPhoto: 'No photo',
        edit: 'Edit',
        delete: 'Delete',
        editProduct: 'Edit Product',
        addProduct: 'Add Product',
        name: 'Name',
        selectCategory: 'Select category',
        price: 'Price',
        description: 'Description',
        cancel: 'Cancel',
        save: 'Save',
        confirmDelete: 'Delete product?',
    },
    uz: {
        productsTitle: 'Mahsulotlar',
        add: 'Qo‘shish',
        searchPlaceholder: 'Qidirish...',
        allCategories: 'Barcha toifalar',
        sort: 'Saralash',
        priceAsc: 'Narxi ↑',
        priceDesc: 'Narxi ↓',
        noPhoto: 'Foto yo‘q',
        edit: 'Tahrirlash',
        delete: 'O‘chirish',
        editProduct: 'Mahsulotni tahrirlash',
        addProduct: 'Mahsulot qo‘shish',
        name: 'Nomi',
        selectCategory: 'Toifani tanlang',
        price: 'Narxi',
        description: 'Tavsifi',
        cancel: 'Bekor qilish',
        save: 'Saqlash',
        confirmDelete: 'Mahsulotni o‘chirishni xohlaysizmi?',
    },
};

// 💡 Обновленная функция перевода для использования currentLang
const t = (key) => {
    const lang = currentLang.value || 'ru';
    let translation = messages[lang]?.[key];
    
    // Fallback to Russian
    if (!translation) {
        translation = messages['ru']?.[key];
    }
    
    return translation || key;
};

// 💡 Форматирование валюты для отображения
const formatCurrency = (value) => {
  const lang = currentLang.value;
  const num = Number(value || 0);

  if (lang === 'uz') {
    // Используем 'ru-RU' для узбекского, чтобы получить правильный разделитель тысяч
    return new Intl.NumberFormat('ru-RU').format(num) + ' so‘m';
  } else if (lang === 'en') {
    // Используем 'en-US' для английского
    return new Intl.NumberFormat('en-US').format(num) + ' sum';
  }
  // По умолчанию (ru)
  return new Intl.NumberFormat('ru-RU').format(num) + ' сум';
};


const products = ref([])
const modal = ref(false)
const edit = ref(false)
const editId = ref(null)

const form = ref({ name: '', category: '', price: '', description: '', imageUrl: null })

const search = ref('')
const category = ref('')
const sort = ref('')

const load = async () => {
  const res = await fetch('http://localhost:3000/products')
  products.value = await res.json()
}

onMounted(load)

const categories = computed(() => [...new Set(products.value.map((p) => p.category))])

const filtered = computed(() => {
  let list = [...products.value]

  if (search.value)
    list = list.filter((p) => p.name.toLowerCase().includes(search.value.toLowerCase()))

  if (category.value)
    list = list.filter((p) => p.category === category.value)

  if (sort.value === 'asc') list.sort((a, b) => a.price - b.price)
  if (sort.value === 'desc') list.sort((a, b) => b.price - a.price)

  return list
})

const fileUpload = (e) => {
  const file = e.target.files[0]
  // 💡 В реальном приложении: здесь должен быть код для загрузки файла на сервер и получения постоянного URL.
  // URL.createObjectURL(file) подходит только для временного локального предпросмотра.
  if (file) form.value.imageUrl = URL.createObjectURL(file)
}

const openAdd = () => {
  edit.value = false
  form.value = { name: '', category: '', price: '', description: '', imageUrl: null }
  modal.value = true
}

const openEdit = (p) => {
  edit.value = true
  editId.value = p.id
  form.value = { ...p }
  modal.value = true
}

const save = async () => {
  if (edit.value) {
    // 💡 Примечание: В оригинальном коде URL был `http://localhost:3000/api/products/`, 
    // но для json-server обычно используется `http://localhost:3000/products/`. 
    // Я оставляю `api/products` как в оригинале, предполагая, что это ваш реальный API.
    await fetch(`http://localhost:3000/api/products/${editId.value}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form.value),
    })
  } else {
    const newProd = { id: Date.now(), ...form.value }
    await fetch('http://localhost:3000/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProd),
    })
  }

  modal.value = false
  load()
}

const remove = async (id) => {
  // 💡 Используем переведенную строку
  if (!confirm(t('confirmDelete'))) return
  
  // 💡 Я также оставляю URL `api/products` как в оригинале.
  await fetch(`http://localhost:3000/api/products/${id}`, { method: 'DELETE' })
  load()
}
</script>

<style scoped>
button { transition: 0.2s; }
input, select, textarea { outline: none; }

/* Добавлены стили для инпутов в модалке */
.light-input {
    border-color: #d1d5db; /* gray-300 */
    background-color: #fff;
    color: #1f2937; /* gray-900 */
}
.dark-input {
    border-color: #4b5563; /* gray-600 */
    background-color: #374151; /* gray-700 */
    color: #f3f4f6; /* gray-100 */
}
</style>