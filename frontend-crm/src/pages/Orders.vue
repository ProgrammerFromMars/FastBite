<template>
  <div class="kanban p-6 grid grid-cols-3 gap-6 min-h-screen transition-colors duration-300">
    
    <div v-for="status in statuses" :key="status.value" 
         :class="columnClass" 
         @dragover.prevent 
         @drop="onDrop($event, status.value)">
      <h2 :class="titleClass" class="text-xl font-semibold mb-4 text-center">{{ t(status.label) }}</h2>

      <div v-for="order in filteredOrders(status.value)" :key="order.id" 
           :class="orderCardClass"
           draggable="true" 
           @dragstart="onDragStart(order)" 
           @dragend="onDragEnd"
           @click="status.value === 'new' && openAssignModal(order)">
        <h3 class="font-semibold text-lg">🧾 {{ t('orders') }} №{{ order.id }}</h3>
        <p class="text-gray-600 text-sm">{{ new Date(order.createdAt).toLocaleString() }}</p>
        <ul class="text-sm mt-2 list-disc pl-5">
          <li v-for="item in order.items" :key="item.name">{{ item.name }} — {{ item.quantity }} × {{ item.price }} сум</li>
        </ul>
        <p class="mt-2 font-bold text-right">{{ order.total }} сум</p>
        <p v-if="order.assignedUserName" class="text-sm text-blue-600 mt-1">👤 {{ order.assignedUserName }}</p>
      </div>
    </div>

    <div v-if="showAssignModal" class="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div :class="modalClass">
        <h3 class="text-lg font-semibold mb-4">{{ t('assignEmployee') }}</h3>
        <select v-model="selectedUserId" class="w-full p-2 border rounded mb-4">
          <option value="">{{ t('chooseEmployee') }}</option>
          <option v-for="u in users" :key="u.id" :value="u.id">{{ u.firstName }} {{ u.lastName }}</option>
        </select>

        <div class="flex justify-end gap-2">
          <button @click="assignUser" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">{{ t('assign') }}</button>
          <button @click="closeModal" class="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400">{{ t('cancel') }}</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, inject } from "vue";
import axios from "axios";
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
const orders = ref([]);
const draggedOrder = ref(null);
const isDragging = ref(false); // Флаг процесса перетаскивания
const statuses = [
  { value: "new", label: "newOrders" },
  { value: "inProgress", label: "inProgress" },
  { value: "done", label: "done" },
];
const showAssignModal = ref(false);
const selectedOrder = ref(null);
const selectedUserId = ref("");
const users = ref([]);
let refreshTimer = null; // Переменная для таймера

// --- Глобальная тема через inject ---
const theme = inject('theme');

const columnClass = computed(() =>
  theme.value === 'light'
    ? 'bg-gray-100 rounded-xl p-4 shadow min-h-[400px]'
    : 'bg-gray-800 rounded-xl p-4 shadow min-h-[400px]'
);
const titleClass = computed(() => theme.value === 'light' ? 'text-gray-800' : 'text-gray-100');
const orderCardClass = computed(() =>
  theme.value === 'light'
    ? 'bg-white rounded-lg shadow p-3 mb-3 cursor-move hover:shadow-lg transition'
    : 'bg-gray-700 rounded-lg shadow p-3 mb-3 cursor-move hover:shadow-lg transition text-white'
);
const modalClass = computed(() =>
  theme.value === 'light' ? 'bg-white p-6 rounded-xl w-80' : 'bg-gray-800 p-6 rounded-xl w-80 text-white'
);

// --- Логика заказов ---
async function loadOrders() {
  // Если пользователь сейчас перетаскивает карточку или открыта модалка, не обновляем список
  if (isDragging.value || showAssignModal.value) return;

  try {
    const response = await axios.get("http://localhost:3000/orders");
    orders.value = response.data;
  } catch (err) {
    console.error("Ошибка загрузки заказов:", err);
  }
}

async function loadUsers() {
  try {
    users.value = (await axios.get("http://localhost:3000/users")).data;
  } catch (err) {
    console.error(err);
  }
}

function filteredOrders(status) {
  return orders.value.filter(o => o.status === status);
}

// --- Drag & Drop ---
function onDragStart(order) {
  draggedOrder.value = order;
  isDragging.value = true;
}

function onDragEnd() {
  isDragging.value = false;
  draggedOrder.value = null;
}

async function onDrop(e, newStatus) {
  e.preventDefault();
  isDragging.value = false;
  
  if (!draggedOrder.value) return;
  const orderId = draggedOrder.value.id;
  if (draggedOrder.value.status === newStatus) return;

  try {
    const updated = { ...draggedOrder.value, status: newStatus };
    // Сначала обновляем локально для мгновенного отклика (Optimistic UI)
    const orderIndex = orders.value.findIndex(o => o.id === orderId);
    if (orderIndex !== -1) orders.value[orderIndex].status = newStatus;

    await axios.put(`http://localhost:3000/orders/${orderId}`, updated);
  } catch (err) {
    console.error("Ошибка при обновлении статуса:", err);
    loadOrders(); // В случае ошибки возвращаем актуальные данные
  } finally {
    draggedOrder.value = null;
  }
}

// --- Назначение сотрудника ---
function openAssignModal(order) {
  selectedOrder.value = order;
  selectedUserId.value = order.assignedUserId || "";
  showAssignModal.value = true;
}

function closeModal() {
  showAssignModal.value = false;
  selectedOrder.value = null;
  selectedUserId.value = "";
}

async function assignUser() {
  if (!selectedUserId.value || !selectedOrder.value) return;
  const user = users.value.find(u => u.id === selectedUserId.value);
  
  const updatedOrder = { 
    ...selectedOrder.value, 
    assignedUserId: user.id,
    assignedUserName: `${user.firstName} ${user.lastName}`
  };

  try {
    await axios.put(`http://localhost:3000/orders/${selectedOrder.value.id}`, updatedOrder);
    await loadOrders();
    closeModal();
  } catch (err) {
    console.error(err);
  }
}

// --- Жизненный цикл ---
onMounted(() => {
  loadOrders();
  loadUsers();

  // Запуск автообновления каждые 5 секунд
  refreshTimer = setInterval(loadOrders, 5000);
});

onUnmounted(() => {
  // Очистка таймера при уходе со страницы
  if (refreshTimer) clearInterval(refreshTimer);
});
</script>

<style scoped>
.kanban { user-select: none; }
/* Добавляем плавность перемещения карточек */
.order-card-move {
  transition: transform 0.3s ease;
}
</style>