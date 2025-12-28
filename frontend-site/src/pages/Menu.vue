<template>
  <div
    :class="[
      'min-h-screen transition-colors duration-300 font-sans',
      store.theme === 'dark' ? 'bg-gray-950 text-gray-100' : 'bg-gray-50 text-gray-900'
    ]"
  >
    <!-- Menu Section -->
    <main id="menu" class="max-w-7xl mx-auto px-6 py-12">
      <div
        :class="[
          'rounded-2xl p-6 shadow-md transition-colors duration-300 backdrop-blur-sm',
          store.theme === 'dark' ? 'bg-gray-900/80 text-gray-100' : 'bg-white/80 text-gray-900'
        ]"
      >
        <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <h2 class="text-xl font-semibold">🍔 {{ t('menu_title') }}</h2>

          <!-- Filters -->
          <div class="flex flex-wrap gap-3 items-center">
            <!-- Search -->
            <input
              v-model="search"
              type="text"
              :placeholder="t('search_placeholder')"
              :class="[
                'px-4 py-2 rounded-lg border focus:border-amber-500 outline-none transition',
                store.theme === 'dark'
                  ? 'bg-gray-800 border-gray-600 text-gray-100 placeholder-gray-400'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              ]"
            />

            <!-- Category Select -->
            <select
              v-model="selectedCategory"
              :class="[
                'px-4 py-2 rounded-lg border focus:border-amber-500 outline-none transition',
                store.theme === 'dark'
                  ? 'bg-gray-800 border-gray-600 text-gray-100'
                  : 'bg-white border-gray-300 text-gray-900'
              ]"
            >
              <option value="">{{ t('all_categories') }}</option>
              <option v-for="cat in localizedCategories" :key="cat" :value="cat">{{ cat }}</option>
            </select>

            <!-- Sort Select -->
            <select
              v-model="sortOrder"
              :class="[
                'px-4 py-2 rounded-lg border focus:border-amber-500 outline-none transition',
                store.theme === 'dark'
                  ? 'bg-gray-800 border-gray-600 text-gray-100'
                  : 'bg-white border-gray-300 text-gray-900'
              ]"
            >
              <option value="">{{ t('sort_none') }}</option>
              <option value="asc">{{ t('sort_asc') }}</option>
              <option value="desc">{{ t('sort_desc') }}</option>
            </select>

            <!-- Reset Button -->
            <button
              @click="resetFilters"
              class="rounded-lg bg-red-600 px-4 py-2 text-white shadow hover:bg-red-700 transition"
            >
              {{ t('reset') }}
            </button>
          </div>
        </div>

        <!-- Products Grid -->
        <div
          v-if="filteredProducts.length"
          class="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
        >
          <div
            v-for="item in filteredProducts"
            :key="item.id"
            :class="[
              'group relative overflow-hidden rounded-3xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1',
              store.theme === 'dark' ? 'bg-gray-700 text-gray-100' : 'bg-white text-gray-900'
            ]"
          >
            <div class="relative">
              <img
                :src="item.imageUrl || item.image"
                alt="product"
                class="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span
                class="absolute top-3 left-3 rounded-md bg-amber-500 px-3 py-1 text-sm text-white shadow"
              >
                {{ item.category }}
              </span>
            </div>
            <div class="p-4 flex flex-col gap-3">
              <div>
                <h3 class="font-semibold text-lg group-hover:text-amber-600 transition-colors">{{ item.nameTranslated }}</h3>
                <p class="text-sm" :class="store.theme === 'dark' ? 'text-gray-300' : 'text-gray-500'">
                  {{ item.descriptionTranslated || t('default_description') }}
                </p>
              </div>
              <div class="mt-auto flex items-center justify-between">
                <p class="text-lg font-bold text-amber-500">{{ formatPrice(item.price) }}</p>
                <button
                  @click="addToCart(item)"
                  class="rounded-full bg-amber-500 px-3 py-2 text-white shadow hover:bg-amber-600 active:scale-95 transition"
                >
                  {{ t('add') }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty state -->
        <p
          v-else
          class="mt-8 text-center"
          :class="store.theme === 'dark' ? 'text-gray-300' : 'text-gray-500'"
        >
          😕 {{ t('no_products') }}
        </p>
      </div>
    </main>

    <!-- Floating Cart Button -->
    <button
      @click="toggleCart"
      class="fixed bottom-6 right-6 z-50 rounded-full bg-amber-500 p-4 text-white shadow-lg hover:bg-amber-600 active:scale-95 transition"
      title="Корзина"
    >
      🛒 {{ cartCount }}
    </button>

    <!-- Cart Sidebar -->
    <transition name="slide-fade">
      <div v-if="showCart" class="fixed inset-0 z-40 flex" aria-modal="true">
        <div @click="toggleCart" class="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>

        <div
          class="relative z-50 ml-auto flex h-full w-full max-w-md flex-col overflow-y-auto shadow-xl rounded-l-3xl transition-transform duration-300"
          :class="store.theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-white text-gray-900'"
        >
          <div class="flex items-center justify-between p-4 shadow-sm">
            <h2 class="text-lg font-semibold text-amber-600">🛒 {{ t('cart') }}</h2>
            <button
              @click="toggleCart"
              class="rounded-full p-1 text-gray-500 hover:bg-gray-100 dark:text-gray-400 transition"
            >
              <svg
                class="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div v-if="cart.length > 0" class="flex-1 overflow-y-auto p-4">
            <div
              v-for="item in cart"
              :key="item.id"
              class="mb-4 flex items-start gap-4 border-b border-gray-200 dark:border-gray-700 pb-4"
            >
              <img
                :src="item.imageUrl || item.image"
                class="h-20 w-20 rounded-lg object-cover"
              />
              <div class="flex-1">
                <h3 class="font-semibold">{{ item.nameTranslated }}</h3>
                <p class="text-sm" :class="store.theme === 'dark' ? 'text-gray-300' : 'text-gray-500'">
                  {{ t('quantity') }}: {{ item.quantity }}
                </p>
                <p class="font-medium text-amber-500">
                  {{ formatPrice(item.price * item.quantity) }}
                </p>
              </div>
              <div class="flex flex-col gap-2 items-end">
                <div class="flex gap-2">
                  <button
                    @click="decrease(item)"
                    :class="[
                      'px-2 py-1 rounded transition active:scale-95',
                      store.theme === 'dark' ? 'bg-gray-600 text-white hover:bg-gray-500' : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                    ]"
                  >
                    −
                  </button>
                  <button
                    @click="increase(item)"
                    :class="[
                      'px-2 py-1 rounded transition active:scale-95',
                      store.theme === 'dark' ? 'bg-gray-600 text-white hover:bg-gray-500' : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                    ]"
                  >
                    +
                  </button>
                </div>
                <button
                  @click="removeFromCart(item.id)"
                  class="text-sm text-red-500 hover:underline transition"
                >
                  {{ t('remove') }}
                </button>
              </div>
            </div>
          </div>

          <div v-else class="flex flex-1 items-center justify-center p-10 text-center" :class="store.theme === 'dark' ? 'text-gray-300' : 'text-gray-500'">
            🛒<br />{{ t('cart_empty') }}
          </div>

          <div v-if="cart.length > 0" class="border-t border-gray-200 dark:border-gray-700 p-4">
            <div class="mb-3 flex justify-between text-lg font-bold">
              <span>{{ t('total') }}:</span>
              <span>{{ formatPrice(totalPrice) }}</span>
            </div>
            <button
              @click="sendOrder"
              class="w-full rounded-xl bg-amber-500 py-3 text-center font-semibold text-white shadow-md hover:bg-amber-600 transition"
            >
              {{ t('order') }}
            </button>
            <button
              @click="clearCart"
              class="mt-3 w-full rounded-xl border border-gray-300 dark:border-gray-700 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            >
              {{ t('clear') }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'
import { useAppStore } from '@/store/useAppStore'

const store = useAppStore()

const products = ref([])
const search = ref('')
const selectedCategory = ref('')
const sortOrder = ref('')
const cart = ref([])
const showCart = ref(false)

// Категории в исходном виде (русский)
const categories = ['Бургер', 'Лаваш', 'Чизбургер', 'Пицца', 'Пирог', 'Хот-дог', 'Картошка', 'Донар', 'Напитки']

// Переводы
const categoryTranslations = {
  ru: { Бургер:'Бургер', Лаваш:'Лаваш', Чизбургер:'Чизбургер', Пицца:'Пицца', Пирог:'Пирог', 'Хот-дог':'Хот-дог', Картошка:'Картошка', Донар:'Донар', Напитки:'Напитки' },
  uz: { Бургер:'Burger', Лаваш:'Lavash', Чизбургер:'Cheeseburger', Пицца:'Pitsa', Пирог:'Pirog', 'Хот-дог':'Hot-dog', Картошка:'Kartoshka', Донар:'Donar', Напитки:'Ichimliklar' },
  en: { Бургер:'Burger', Лаваш:'Lavash', Чизбургер:'Cheeseburger', Пицца:'Pizza', Пирог:'Pie', 'Хот-дог':'Hot-dog', Картошка:'Fries', Донар:'Doner', Напитки:'Drinks' },
}

// Тексты интерфейса
const messages = {
  ru: { menu_title:'Меню продуктов', search_placeholder:'🔍 Поиск продукта...', all_categories:'Все категории', sort_none:'Без сортировки', sort_asc:'Цена ↑', sort_desc:'Цена ↓', reset:'Сбросить', add:'Добавить', no_products:'Продукты не найдены', default_description:'Вкусно и свежо!', cart:'Корзина', cart_empty:'Корзина пуста', total:'Итого', order:'Заказать', clear:'Очистить', quantity:'Кол-во', remove:'Удалить' },
  uz: { menu_title:'Menyu', search_placeholder:'🔍 Mahsulot qidirish...', all_categories:'Barcha kategoriyalar', sort_none:'Saralash yo‘q', sort_asc:'Narx ↑', sort_desc:'Narx ↓', reset:'Qayta o‘rnatish', add:'Qo‘shish', no_products:'Mahsulotlar topilmadi', default_description:'Mazali va yangi!', cart:'Savatcha', cart_empty:'Savatcha bo‘sh', total:'Jami', order:'Buyurtma berish', clear:'Tozalash', quantity:'Soni', remove:'O‘chirish' },
  en: { menu_title:'Menu', search_placeholder:'🔍 Search product...', all_categories:'All categories', sort_none:'No sorting', sort_asc:'Price ↑', sort_desc:'Price ↓', reset:'Reset', add:'Add', no_products:'Products not found', default_description:'Tasty and fresh!', cart:'Cart', cart_empty:'Cart is empty', total:'Total', order:'Order', clear:'Clear', quantity:'Qty', remove:'Remove' },
}

// Переводчик
const t = (key) => messages[store.lang][key] || key

// Локализованные категории
const localizedCategories = computed(() => categories.map(c => categoryTranslations[store.lang][c]))

// Fetch products
onMounted(async () => {
  try { const res = await axios.get('http://localhost:3000/api/products'); products.value = res.data } 
  catch { products.value = demoProducts }
})

// Добавляем перевод к продуктам
watch([products, () => store.lang], () => {
  products.value.forEach(p => {
    p.nameTranslated = p.nameTranslations?.[store.lang] || p.name
    p.descriptionTranslated = p.descriptionTranslations?.[store.lang] || p.description
  })
}, { immediate: true })

// Фильтрация
const filteredProducts = computed(() => {
  let result = products.value.slice()
  if (search.value) result = result.filter(p => p.nameTranslated.toLowerCase().includes(search.value.toLowerCase()))
  if (selectedCategory.value) result = result.filter(p => p.category === selectedCategory.value)
  if (sortOrder.value === 'asc') result = [...result].sort((a,b)=>a.price-b.price)
  else if (sortOrder.value === 'desc') result = [...result].sort((a,b)=>b.price-a.price)
  return result
})

// Cart functions
function toggleCart() { showCart.value = !showCart.value }
function resetFilters() { search.value=''; selectedCategory.value=''; sortOrder.value='' }
function addToCart(product){ const existing=cart.value.find(i=>i.id===product.id); existing?existing.quantity++:cart.value.push({...product,quantity:1}) }
function increase(item){ item.quantity++ }
function decrease(item){ item.quantity>1?item.quantity--:removeFromCart(item.id) }
function removeFromCart(id){ cart.value=cart.value.filter(i=>i.id!==id) }
function clearCart(){ cart.value=[] }

const cartCount = computed(()=>cart.value.reduce((sum,i)=>sum+i.quantity,0))
const totalPrice = computed(()=>cart.value.reduce((sum,i)=>sum+i.price*i.quantity,0))

async function sendOrder() {
  if(cart.value.length===0)return alert(t('cart_empty'))
  try{
    const items=cart.value.map(i=>({name:i.nameTranslated,price:i.price,quantity:i.quantity}))
    const orderData={items,total:totalPrice.value,createdAt:new Date().toISOString()}
    const res=await axios.post('http://localhost:3000/orders',orderData,{headers:{'Content-Type':'application/json'}})
    if(res.status===200||res.status===201){ alert('✅ '+t('order')+'!'); clearCart(); toggleCart() } 
    else alert('⚠️ Сервер не подтвердил заказ!')
  } catch{ alert('❌ Ошибка при отправке заказа!') }
}

function formatPrice(n){ if(typeof n!=='number') n=Number(n)||0; return `${n.toFixed()}сум` }

// Demo products
const demoProducts=[
  {id:'d1',name:'Фирменный бургер',description:'Сочный бургер',price:12.5,category:'Бургер',imageUrl:'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=60',nameTranslations:{ru:'Фирменный бургер',uz:'Maxsus burger',en:'Signature Burger'},descriptionTranslations:{ru:'Сочный бургер',uz:'Shirli burger',en:'Juicy burger'}},
  {id:'d2',name:'Картофель фри',description:'Хрустящая картошка',price:4.5,category:'Картошка',imageUrl:'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=60',nameTranslations:{ru:'Картофель фри',uz:'Kartoshka fri',en:'French Fries'},descriptionTranslations:{ru:'Хрустящая картошка',uz:'Qarsillagan kartoshka',en:'Crispy fries'}},
  {id:'d3',name:'Кола',description:'Освежающий напиток',price:2.5,category:'Напитки',imageUrl:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqiATp33wpuq76vXsxqpmQxJPbWEQ_VZsKAQ&s',nameTranslations:{ru:'Кола',uz:'Kola',en:'Cola'},descriptionTranslations:{ru:'Освежающий напиток',uz:'Salqin ichimlik',en:'Refreshing drink'}}
]
</script>

<style>
.slide-fade-enter-active,
.slide-fade-leave-active { transition: all 0.3s ease-out; }
.slide-fade-enter-from,
.slide-fade-leave-to { opacity: 0; transform: translateX(30px); }
</style>
