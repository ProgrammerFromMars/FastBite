<template>
  <div
    :class="[
      'min-h-screen transition-colors duration-300 font-sans',
      store.theme === 'dark'
        ? 'bg-gray-950 text-gray-100'
        : 'bg-gray-50 text-gray-900',
    ]"
  >
    <transition name="slide-fade">
      <div
        v-if="isCartOpen"
        class="fixed inset-0 z-40 flex"
        aria-modal="true"
      >
        <div
          @click="closeCart"
          class="absolute inset-0 bg-black/60 backdrop-blur-sm"
        ></div>

        <div
          class="relative z-50 ml-auto flex h-full w-full max-w-md flex-col overflow-y-auto shadow-xl"
          :class="store.theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-white text-gray-900'"
        >
          <div class="flex items-center justify-between p-4 shadow-sm">
            <h2 class="text-lg font-semibold text-amber-600 dark:text-amber-400">
              {{ t('cartTitle') }}
            </h2>
            <button
              @click="closeCart"
              class="rounded-full p-1 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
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

          <div v-if="cartItems.length > 0" class="flex-1 overflow-y-auto p-4">
            <div
              v-for="item in cartItems"
              :key="item.id"
              class="mb-4 flex items-start gap-4"
            >
              <img
                :src="item.image"
                class="h-20 w-20 rounded-lg object-cover"
              />
              <div class="flex-1">
                <h3 class="font-semibold">{{ localName(item) }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">
                  {{ t('quantity') }}: {{ item.quantity }}
                </p>
                <p class="font-medium text-amber-500">
                  {{ formatPrice(item.price * item.quantity) }}
                </p>
              </div>
              <button
                @click="removeFromCart(item.id)"
                class="text-sm text-red-500 hover:text-red-700"
              >
                {{ t('remove') }}
              </button>
            </div>
          </div>

          <div
            v-else
            class="flex flex-1 items-center justify-center p-10 text-center"
          >
            <p class="text-gray-500 dark:text-gray-400">
              🛒<br />{{ t('emptyCart') }}
            </p>
          </div>

          <div
            v-if="cartItems.length > 0"
            class="border-t border-gray-200 p-4 dark:border-gray-700"
          >
            <div class="mb-3 flex justify-between text-lg font-bold">
              <span>{{ t('total') }}:</span>
              <span>{{ formatPrice(cartTotal) }}</span>
            </div>
            <button
              @click="checkout"
              class="w-full rounded-xl bg-amber-500 py-3 text-center font-semibold text-white shadow-md transition-all hover:bg-amber-600"
            >
              {{ t('checkout') }}
            </button>
          </div>
        </div>
      </div>
    </transition>

    <main class="pt-28">
      <section
        id="home"
        class="max-w-7xl mx-auto grid items-center gap-10 px-6 py-20 lg:grid-cols-2"
      >
        <div>
          <h2
            class="text-4xl font-extrabold leading-tight text-amber-600 dark:text-amber-400 lg:text-5xl"
          >
            {{ t('headline') }}
          </h2>
          <p class="mt-4 text-lg opacity-80">{{ t('subhead') }}</p>

          <div class="mt-6 flex flex-wrap gap-3">
            <a
              href="menu"
              class="rounded-full bg-amber-500 px-6 py-3 font-semibold text-white shadow-md transition-all hover:bg-amber-600"
              >{{ t('viewMenu') }}</a
            >
            <a
              :href="telegramBotStartUrl"
              target="_blank"
              class="rounded-full border border-gray-300 px-6 py-3 transition-all hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
              >{{ t('chatTelegram') }}</a
            >
          </div>

          <div class="mt-8 grid grid-cols-3 gap-4">
            <div
              class="rounded-2xl p-4 shadow-sm transition-colors"
              :class="store.theme === 'dark' ? 'bg-gray-800' : 'bg-white'"
            >
              <div class="text-3xl font-bold">⏱️</div>
              <div class="text-sm opacity-80">{{ t('fast') }}</div>
            </div>
            <div
              class="rounded-2xl p-4 shadow-sm transition-colors"
              :class="store.theme === 'dark' ? 'bg-gray-800' : 'bg-white'"
            >
              <div class="text-3xl font-bold">🔥</div>
              <div class="text-sm opacity-80">{{ t('hot') }}</div>
            </div>
            <div
              class="rounded-2xl p-4 shadow-sm transition-colors"
              :class="store.theme === 'dark' ? 'bg-gray-800' : 'bg-white'"
            >
              <div class="text-3xl font-bold">💬</div>
              <div class="text-sm opacity-80">{{ t('support') }}</div>
            </div>
          </div>

          <div class="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div
              v-for="(badge, idx) in badges"
              :key="idx"
              class="rounded-xl p-3 text-center shadow-sm transition-colors"
              :class="store.theme === 'dark' ? 'bg-gray-800' : 'bg-white'"
            >
              <div class="text-lg font-bold">{{ badge.title }}</div>
              <div class="text-xs opacity-70">{{ badge.desc }}</div>
            </div>
          </div>
        </div>

        <div class="relative">
          <img
            src="https://img.freepik.com/free-photo/grilled-hamburger-meal-with-fries-cheese-generative-ai_188544-8488.jpg"
            alt="hero"
            class="h-96 w-full rounded-3xl object-cover shadow-2xl"
          />
          <div
            class="absolute -bottom-8 left-8 w-60 rounded-xl p-4 shadow-lg transition-colors"
            :class="store.theme === 'dark' ? 'bg-black/90 text-gray-100' : 'bg-white text-gray-900'"
          >
            <div class="text-sm font-semibold">{{ t('popular') }}</div>
            <div class="text-sm opacity-80">{{ t('popularList') }}</div>
          </div>
        </div>
      </section>
    </main>

    <section class="max-w-7xl mx-auto px-6 py-16">
      <h2
        class="mb-12 text-center text-3xl font-bold text-amber-600 dark:text-amber-400 md:text-4xl"
      >
        {{ t('popular') }}
      </h2>

      <div class="grid gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3">
        <div
          v-for="p in popularProducts"
          :key="p.id"
          class="flex flex-col rounded-2xl shadow-md transition-all hover:-translate-y-1 hover:shadow-2xl"
          :class="store.theme === 'dark' ? 'bg-gray-800' : 'bg-white'"
        >
          <img
            :src="p.image"
            class="h-52 w-full rounded-t-2xl object-cover"
            alt=""
          />
          <div class="flex flex-1 flex-col justify-between p-5">
            <div>
              <h3 class="mb-1 text-lg font-semibold">{{ localName(p) }}</h3>
              <p
                class="mb-3 text-sm text-gray-500 line-clamp-2 dark:text-gray-400"
              >
                {{ localDesc(p) }}
              </p>
            </div>
            <div class="mt-auto">
              <p class="mb-3 text-lg font-bold text-amber-500">
                {{ formatPrice(p.price) }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="py-20 bg-amber-500/10 dark:bg-amber-400/5">
      <div class="max-w-6xl mx-auto px-6">
        <h2
          class="mb-12 text-center text-3xl font-bold text-amber-600 dark:text-amber-400 md:text-4xl"
        >
          {{ t('reviews') }}
        </h2>
        <div class="grid gap-8 sm:grid-cols-2 md:grid-cols-3">
          <div
            v-for="r in reviews"
            :key="r.id"
            class="rounded-2xl p-6 shadow-md transition-all hover:shadow-xl"
            :class="store.theme === 'dark' ? 'bg-gray-800' : 'bg-white'"
          >
            <div class="mb-4 flex items-center gap-4">
              <img
                :src="r.avatar"
                class="h-12 w-12 rounded-full ring-2 ring-amber-400/30"
              />
              <div>
                <p class="font-semibold">{{ r.name }}</p>
                <p class="text-sm text-gray-500">{{ r.role }}</p>
              </div>
            </div>
            <p class="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
              {{ r.text }}
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { useAppStore } from '../store/useAppStore'
const store = useAppStore()

const telegramBotStartUrl = 'https://t.me/bot_new_mars_bot' // замените на вашу ссылку

const messages = {
  ru: {
    headline: 'Вкусно. Быстро. Рядом.',
    subhead:
      'Закажите любимые блюда с доставкой или самовывозом — через Telegram за 30 секунд.',
    viewMenu: 'Посмотреть меню',
    openCart: 'Открыть корзину',
    popular: 'Популярное',
    reviews: 'Отзывы клиентов',
    chatTelegram: 'Чат в Telegram',
    fast: 'Быстро',
    hot: 'Горячо',
    support: 'Поддержка',
    popularList: 'Бургеры, Фри, Напитки',
  },
  uz: {
    headline: 'Mazali. Tez. Yaqin.',
    subhead: 'Sevimli taomlaringizni Telegram orqali tez buyurtma qiling.',
    viewMenu: 'Menyuni ko‘rish',
    openCart: 'Savatni ochish',
    popular: 'Mashhur',
    addToCart: 'Savatga',
    reviews: 'Fikrlar',
    chatTelegram: 'Telegramda suhbat',
    fast: 'Tez',
    hot: 'Issiq',
    support: "Qo'llab-quvvatlash",
    popularList: 'Burgerlar, Fri, Ichimliklar',
  },
  en: {
    headline: 'Tasty. Fast. Nearby.',
    subhead:
      'Order your favorite meals for delivery or pickup — directly via Telegram.',
    viewMenu: 'View menu',
    openCart: 'Open cart',
    popular: 'Popular',
    addToCart: 'Add to cart',
    reviews: 'Customer reviews',
    chatTelegram: 'Chat on Telegram',
    fast: 'Fast',
    hot: 'Hot',
    support: 'Support',
    popularList: 'Burgers, Fries, Drinks',
  },
}

const t = (key) => messages[store.lang][key] || key

const badges = [
  { title: 'Быстро', desc: 'Среднее время приготовления 12 минут' },
  { title: 'Свежее', desc: 'Используем только локальные ингредиенты' },
  { title: 'Удобно', desc: 'Оформление через Telegram за 30 секунд' },
  { title: 'Надёжно', desc: 'Поддержка и отслеживание заказа' },
]

const popularProducts = reactive([
  {
    id: 1,
    name: { ru: 'Фирменный бургер', uz: 'Firma burger', en: 'Signature Burger' },
    description: {
      ru: 'Сочный мясной бургер со специальным соусом, свежими овощами и хрустящей булочкой.',
      uz: "Shirin sosli go'shtli burger, yangi sabzavotlar va qarsildoq bulochka.",
      en: 'Juicy beef burger with special sauce, fresh vegetables, and a crispy bun.',
    },
    price: 12.5,
    image:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=60',
  },
  {
    id: 2,
    name: { ru: 'Картофель фри', uz: 'Fri kartoshka', en: 'French Fries' },
    description: {
      ru: 'Золотистый и хрустящий картофель фри, посыпанный морской солью.',
      uz: 'Tilladay qovurilgan kartoshka, dengiz tuzi bilan.',
      en: 'Golden crispy french fries, sprinkled with sea salt.',
    },
    price: 4.5,
    image:
      'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=60',
  },
  {
    id: 3,
    name: { ru: 'Кола 0.5л', uz: 'Kola 0.5l', en: 'Coke 0.5L' },
    description: {
      ru: 'Освежающий напиток в бутылке.',
      uz: 'Shishadagi yengil ichimlik.',
      en: 'Refreshing bottled drink.',
    },
    price: 2.5,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqiATp33wpuq76vXsxqpmQxJPbWEQ_VZsKAQ&s',
  },
])

const reviews = reactive([
  {
    id: 1,
    name: 'Алина',
    role: 'Постоянный клиент',
    avatar: 'https://i.pravatar.cc/80?img=12',
    text: 'FastBite — мой любимый фастфуд! Всё всегда вкусно и быстро доставляют.',
  },
  {
    id: 2,
    name: 'Даврон',
    role: 'Разработчик',
    avatar: 'https://i.pravatar.cc/80?img=5',
    text: 'Люблю оформление через Telegram — буквально в пару кликов!',
  },
  {
    id: 3,
    name: 'Нодира',
    role: 'Студентка',
    avatar: 'https://i.pravatar.cc/80?img=8',
    text: 'Всегда свежие бургеры и дружелюбная поддержка!',
  },
])

function checkout() {
  alert('🚀 ' + t('checkout') + ': ' + t('total') + ' ' + formatPrice(cartTotal.value))
  cartItems.length = 0
  closeCart()
}

function formatPrice(n) {
  return `${n.toFixed(2)}$`
}
function localName(p) {
  return p.name[store.lang] || p.name.ru
}
function localDesc(p) {
  return p.description[store.lang] || p.description.ru
}
</script>

<style>
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease-out;
}
.slide-fade-enter-active > div:first-child,
.slide-fade-leave-active > div:first-child {
  transition: opacity 0.3s ease-out;
}
.slide-fade-enter-active > div:last-child,
.slide-fade-leave-active > div:last-child {
  transition: transform 0.3s ease-out;
}

.slide-fade-enter-from > div:first-child,
.slide-fade-leave-to > div:first-child {
  opacity: 0;
}

.slide-fade-enter-from > div:last-child,
.slide-fade-leave-to > div:last-child {
  transform: translateX(100%);
}
</style>
