<template>
  <div
    :class="[
      'min-h-screen transition-colors duration-300 font-sans',
      store.theme === 'dark' ? 'bg-gray-950 text-gray-100' : 'bg-gray-50 text-gray-900',
    ]"
  >
    <main class="pt-28">
      <!-- О компании -->
      <section
        id="about"
        class="max-w-7xl mx-auto grid items-center gap-10 px-6 py-20 lg:grid-cols-2"
      >
        <div>
          <h2
            class="text-4xl font-extrabold leading-tight text-amber-600 dark:text-amber-400 lg:text-5xl"
          >
            {{ t('aboutHeadline') }}
          </h2>
          <p class="mt-4 text-lg opacity-80">
            {{ t('aboutSubhead') }}
          </p>
          <p class="mt-4 text-gray-700 dark:text-gray-300 leading-relaxed">
            {{ t('aboutDescription') }}
          </p>

          <!-- Миссия -->
          <div class="mt-8 rounded-xl p-6 shadow-sm transition-colors"
            :class="store.theme === 'dark' ? 'bg-gray-800' : 'bg-white'"
          >
            <h3 class="text-xl font-semibold text-amber-600 dark:text-amber-400">{{ t('mission') }}</h3>
            <p class="mt-2 text-sm opacity-80">{{ t('missionDesc') }}</p>
          </div>

          <!-- Ценности -->
          <div class="mt-8 grid grid-cols-3 gap-4">
            <div
              v-for="(value, idx) in values"
              :key="idx"
              class="rounded-2xl p-4 shadow-sm transition-colors text-center"
              :class="store.theme === 'dark' ? 'bg-gray-800' : 'bg-white'"
            >
              <div class="text-3xl font-bold">{{ value.icon }}</div>
              <div class="mt-2 text-sm opacity-80">{{ value.text }}</div>
            </div>
          </div>

          <!-- Бейджи -->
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

        <!-- Изображение компании -->
        <div class="relative">
          <img
            src="https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&w=800&q=60"
            alt="about"
            class="h-96 w-full rounded-3xl object-cover shadow-2xl "
          />
          <div
            class="absolute -bottom-8 left-8 w-60 rounded-xl p-4 shadow-lg transition-colors"
            :class="store.theme === 'dark' ? 'bg-black/90 text-gray-100' : 'bg-white text-gray-900'"
          >
            <div class="text-sm font-semibold">{{ t('ourGoal') }}</div>
            <div class="text-sm opacity-80">{{ t('ourGoalDesc') }}</div>
          </div>
        </div>
      </section>

      <!-- Команда -->
      <section class="max-w-7xl mx-auto px-6 py-20">
        <h2
          class="mb-12 text-center text-3xl font-bold text-amber-600 dark:text-amber-400 md:text-4xl"
        >
          {{ t('team') }}
        </h2>
        <div class="grid gap-8 sm:grid-cols-2 md:grid-cols-3">
          <div
            v-for="member in team"
            :key="member.id"
            class="rounded-2xl p-6 shadow-md transition-all hover:shadow-xl"
            :class="store.theme === 'dark' ? 'bg-gray-800' : 'bg-white'"
          >
            <div class="mb-4 flex items-center gap-4">
              <img
                :src="member.avatar"
                class="h-12 w-12 rounded-full ring-2 ring-amber-400/30"
              />
              <div>
                <p class="font-semibold">{{ member.name }}</p>
                <p class="text-sm text-gray-500">{{ member.role }}</p>
              </div>
            </div>
            <p class="text-sm leading-relaxed text-gray-700 dark:text-gray-500">
              {{ member.bio }}
            </p>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { useAppStore } from '../store/useAppStore'

const store = useAppStore()

const messages = {
  ru: {
    aboutHeadline: 'О нас',
    aboutSubhead: 'Мы готовим вкусную еду быстро и рядом с вами.',
    aboutDescription:
      'FastBite — это команда профессионалов, которая любит готовить и радовать клиентов. Мы используем только свежие ингредиенты и заботимся о качестве каждого блюда. Наша цель — сделать вкусную еду доступной для всех, обеспечивая быструю доставку и удобный заказ через Telegram.',
    mission: 'Наша миссия',
    missionDesc: 'Доставлять вкусные блюда быстро, удобно и с заботой о каждом клиенте.',
    ourGoal: 'Наша цель',
    ourGoalDesc: 'Сделать качественную еду доступной для всех.',
    team: 'Наша команда',
    fast: 'Быстро',
    freshBadge: 'Свежее',
    convenient: 'Удобно',
    reliable: 'Надёжно',
    quality: 'Высокое качество',
    speed: 'Быстрая доставка',
    fresh: 'Свежие продукты',
  },
  uz: {
    aboutHeadline: 'Biz haqimizda',
    aboutSubhead: 'Biz mazali taomlarni tez va yaqin yetkazamiz.',
    aboutDescription:
      'FastBite — bu professional jamoa, ular ovqat tayyorlashni sevadi va mijozlarni quvontiradi. Faqat yangi ingredientlardan foydalanamiz va har bir taomning sifatiga g‘amxo‘rlik qilamiz. Maqsadimiz — mazali ovqatni hamma uchun tez yetkazish va Telegram orqali qulay buyurtma qilish.',
    mission: 'Bizning missiyamiz',
    missionDesc: 'Mazali taomlarni tez va qulay yetkazish, har bir mijozga g‘amxo‘rlik qilish.',
    ourGoal: 'Bizning maqsadimiz',
    ourGoalDesc: 'Sifatli ovqatni hamma uchun mavjud qilish.',
    team: 'Bizning jamoa',
    fast: 'Tez',
    freshBadge: 'Yangi',
    convenient: 'Qulay',
    reliable: 'Ishonchli',
    quality: "Yuqori sifat",
    speed: 'Tez yetkazish',
    fresh: 'Yangi mahsulotlar',
  },
  en: {
    aboutHeadline: 'About Us',
    aboutSubhead: 'We prepare delicious food quickly and nearby.',
    aboutDescription:
      'FastBite is a team of professionals who love cooking and delighting customers. We use only fresh ingredients and care about the quality of every dish. Our goal is to make tasty food accessible to everyone, providing fast delivery and easy ordering via Telegram.',
    mission: 'Our Mission',
    missionDesc: 'Deliver tasty meals quickly, conveniently, and with care for every customer.',
    ourGoal: 'Our Goal',
    ourGoalDesc: 'Make quality food accessible to everyone.',
    team: 'Our Team',
    fast: 'Fast',
    freshBadge: 'Fresh',
    convenient: 'Convenient',
    reliable: 'Reliable',
    quality: 'High-quality',
    speed: 'Fast delivery',
    fresh: 'Fresh products',
  },
}

const t = (key) => messages[store.lang][key] || key

// Преимущества компании
const values = reactive([
  { icon: '🏆', text: t('quality') },
  { icon: '⚡', text: t('speed') },
  { icon: '💚', text: t('fresh') },
])

// Бейджи
const badges = reactive([
  { title: t('fast'), desc: 'Среднее время приготовления 12 минут' },
  { title: t('freshBadge'), desc: 'Используем только локальные ингредиенты' },
  { title: t('convenient'), desc: 'Оформление через Telegram за 30 секунд' },
  { title: t('reliable'), desc: 'Поддержка и отслеживание заказа' },
])

// Команда
const team = reactive([
  {
    id: 1,
    name: 'Алина',
    role: 'Шеф-повар',
    avatar: 'https://i.pravatar.cc/80?img=12',
    bio: 'Отвечает за вкус каждого блюда и новые рецепты.',
  },
  {
    id: 2,
    name: 'Даврон',
    role: 'Менеджер доставки',
    avatar: 'https://i.pravatar.cc/80?img=5',
    bio: 'Обеспечивает быструю доставку и контроль качества.',
  },
  {
    id: 3,
    name: 'Нодира',
    role: 'Координатор Telegram-заказов',
    avatar: 'https://i.pravatar.cc/80?img=8',
    bio: 'Помогает клиентам удобно оформить заказы через Telegram.',
  },
])
</script>
