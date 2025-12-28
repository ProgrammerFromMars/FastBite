<template>
  <div :class="['p-6 min-h-screen transition', isDark ? 'bg-gray-900 text-white' : 'bg-gray-100 text-black']">
    <h1 class="text-3xl font-bold mb-6 text-center">🍔 {{ t('liveHack') }}</h1>

    <!-- Категории -->
    <div class="flex flex-wrap justify-center gap-4 mb-6">
      <button
        v-for="category in categories"
        :key="category.name"
        @click="selectCategory(category)"
        :class="[ 'px-5 py-3 rounded-xl transition hover:scale-105', 
                  isDark ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-500 text-white hover:bg-blue-600']"
      >
        {{ t(category.name) }}
      </button>
    </div>

    <!-- Продукты -->
    <div v-if="selectedCategory" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="product in selectedCategory.items"
        :key="product.name"
        @click="openModal(product)"
        :class="[ 'rounded-2xl shadow cursor-pointer p-4 transition hover:shadow-lg', 
                  isDark ? 'bg-gray-800 text-white' : 'bg-white text-black']"
      >
        <img :src="product.image" alt="" class="w-full h-40 object-cover rounded-xl mb-3"/>
        <h3 class="text-xl font-semibold">{{ t(product.name) }}</h3>
      </div>
    </div>

    <!-- Модальное окно -->
    <div
      v-if="showModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="closeModal"
    >
      <div :class="['rounded-2xl p-6 w-96 relative transition', isDark ? 'bg-gray-800 text-white' : 'bg-white text-black']">
        <button @click="closeModal" class="absolute top-2 right-3 text-2xl opacity-70 hover:opacity-100">✕</button>
        <img :src="selectedProduct.image" alt="" class="w-full h-48 object-cover rounded-xl mb-4"/>
        <h2 class="text-2xl font-bold mb-2">{{ t(selectedProduct.name) }}</h2>
        <p class="opacity-80 mb-2">{{ t(selectedProduct.description) }}</p>
        <p class="opacity-70 text-sm">Ингредиенты: {{ selectedProduct.ingredients }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, inject, computed } from 'vue'
import { useI18n } from 'vue-i18n'

// ГЛОБАЛЬНЫЙ scope i18n — чтобы работало переключение языка
const { t } = useI18n({ useScope: 'global' })

const theme = inject('theme', ref('light'))
const isDark = computed(() => theme.value === 'dark')

// Категории и продукты (i18n ключи)
const categories = ref([
  {
    name: 'pizza',
    items: [
      { name: 'pepperoni', image: 'https://avatars.mds.yandex.net/get-vertis-journal/3934100/52e2da20-4226-46c6-8bcb-bf48560f7288.jpeg/1600x1600', description: 'pepperoni_desc', ingredients: 'Пепперони, сыр моцарелла, томатный соус, орегано' },
      { name: 'margarita', image: 'https://lamortazza.ru/upload/iblock/6c9/yn3s6evzjvu8jdz1m51moyl9klr02tdv/margarita_850_g.webp', description: 'margarita_desc', ingredients: 'Сыр моцарелла, томаты, базилик, томатный соус' },
      { name: 'italiano', image: 'https://rollstime.ru/api-old/nuber/images/shop/product/e671eb10-b94d-4a15-8435-67f995710298/1887f40d-65fa-4453-965a-db47ca5e443d.jpg', description: 'italiano_desc', ingredients: 'Ветчина, грибы, сыр, итальянские специи' }
    ]
  },
  {
    name: 'burger',
    items: [
      { name: 'cheeseburger', image: 'https://cdn.pixabay.com/photo/2023/10/20/17/30/hamburger-8329939_1280.jpg', description: 'cheeseburger_desc', ingredients: 'Булка, котлета, сыр, помидор, соус' },
      { name: 'doubleBurger', image: 'https://www.garrys.com.ua/6btitle/ua-da.jpg?1753530645', description: 'doubleBurger_desc', ingredients: 'Булка, 2 котлеты, сыр чеддер, лук, BBQ' }
    ]
  },
  {
    name: 'salad',
    items: [
      { name: 'caesar', image: 'https://cdn.pixabay.com/photo/2017/05/07/08/56/caesar-salad-2290812_1280.jpg', description: 'caesar_desc', ingredients: 'Курица, салат романо, сухарики, соус цезарь' },
      { name: 'greek', image: 'https://cdn.pixabay.com/photo/2017/01/19/15/05/greek-salad-1992390_1280.jpg', description: 'greek_desc', ingredients: 'Помидоры, огурцы, оливки, фета' }
    ]
  },
  {
    name: 'drinks',
    items: [
      { name: 'bubbleTea', image: 'https://lifehacker.ru/wp-content/uploads/2021/04/Depositphotos_107243282_xl-2015_1617277895-scaled.jpg', description: 'bubbleTea_desc', ingredients: 'Чай, молоко, тапиока, лёд' },
      { name: 'fruitTea', image: 'https://robb.report/upload/img_cache/85d/85d04d41f37bd5c145f24cb5ebf724aa_cropped_600x465.jpg', description: 'fruitTea_desc', ingredients: 'Чай, цитрус, яблоко, специи' },
      { name: 'cappuccino', image: 'https://mircoffee.ru/ckfinder/userfiles/images/1348611114_02-kapuchino.jpg', description: 'cappuccino_desc', ingredients: 'Эспрессо, молоко, пена' }
    ]
  },
  {
    name: 'desserts',
    items: [
      { name: 'tiramisu', image: 'https://cdn.pixabay.com/photo/2017/05/03/18/27/tiramisu-2288056_1280.jpg', description: 'tiramisu_desc', ingredients: 'Маскарпоне, кофе, бисквит, какао' },
      { name: 'cheesecake', image: 'https://cdn.pixabay.com/photo/2016/11/29/04/00/cheesecake-1869131_1280.jpg', description: 'cheesecake_desc', ingredients: 'Сыр, сливки, печенье, ваниль' }
    ]
  },
  {
    name: 'pasta',
    items: [
      { name: 'carbonara', image: 'https://cdn.pixabay.com/photo/2017/02/15/10/39/pasta-2061563_1280.jpg', description: 'carbonara_desc', ingredients: 'Спагетти, бекон, сливки, пармезан' },
      { name: 'bolognese', image: 'https://cdn.pixabay.com/photo/2018/05/08/08/52/spaghetti-3388179_1280.jpg', description: 'bolognese_desc', ingredients: 'Спагетти, говядина, томаты, специи' }
    ]
  }
])

const selectedCategory = ref(null)
const selectedProduct = ref({})
const showModal = ref(false)

const selectCategory = (category) => selectedCategory.value = category
const openModal = (product) => { selectedProduct.value = product; showModal.value = true }
const closeModal = () => showModal.value = false
</script>

<style scoped>
body { font-family: 'Poppins', sans-serif; }
</style>
