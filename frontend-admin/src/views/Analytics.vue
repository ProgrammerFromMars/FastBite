<template>
  <div :class="['p-6 min-h-screen transition-colors duration-300', isDark ? 'bg-gray-900 text-gray-100' : 'bg-gray-100 text-gray-900']">
    <h1 class="text-3xl font-bold mb-6 text-center">📊 {{ t('dashboard') }}</h1>
    <div class="grid grid-cols-2 md:grid-cols-2 gap-6">
      <div class="card">
        <h2 class="card-title">{{ t('ordersStatus') }}</h2>
        <DoughnutChart :data="statusChartData" :options="chartOptions" />
      </div>
      <div class="card">
        <h2 class="card-title">{{ t('revenueDay') }}</h2>
        <BarChart :data="revenueDayChartData" :options="chartOptions" />
      </div>
      <div class="card md:col-span-2">
        <h2 class="card-title">{{ t('revenueMonth') }}</h2>
        <LineChart :data="revenueMonthChartData" :options="chartOptions" />
      </div>
      <div class="card md:col-span-2">
        <h2 class="card-title">{{ t('topEmployees') }}</h2>
        <BarChart :data="topEmployeeChartData" :options="chartOptions" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAppStore } from '../store/useAppStore.js';
import axios from 'axios';
import DoughnutChart from '../components/DoughnutChart.vue';
import BarChart from '../components/BarChart.vue';
import LineChart from '../components/LineChart.vue';

const store = useAppStore();
const isDark = computed(() => store.theme === 'dark');

const messages = {
  ru: { dashboard: "Панель аналитики", ordersStatus: "Заказы по статусу", revenueDay: "Выручка за день", revenueMonth: "Выручка по месяцам", topEmployees: "Лучшие сотрудники" },
  en: { dashboard: "Analytics Dashboard", ordersStatus: "Orders by Status", revenueDay: "Revenue per Day", revenueMonth: "Revenue per Month", topEmployees: "Top Employees" },
  uz: { dashboard: "Analitika Paneli", ordersStatus: "Buyurtmalar holati", revenueDay: "Kunlik daromad", revenueMonth: "Oylik daromad", topEmployees: "Eng yaxshi xodimlar" }
};
const t = (key) => messages[store.lang]?.[key] || key;

// Chart data
const orders = ref([]);
const statusChartData = ref({ labels: ["New","In Progress","Done"], datasets:[{ data:[0,0,0], backgroundColor:["#3B82F6","#FACC15","#16A34A"] }]});
const revenueDayChartData = ref({ labels:[], datasets:[{ label:"Revenue", data:[], backgroundColor:"#3B82F6"}] });
const revenueMonthChartData = ref({ labels:[], datasets:[{ label:"Monthly Revenue", data:[], borderColor:"#10B981", borderWidth:4 }] });
const topEmployeeChartData = ref({ labels:[], datasets:[{ label:"Completed Orders", data:[], backgroundColor:"#8B5CF6" }] });

const chartOptions = computed(() => ({
  responsive:true,
  maintainAspectRatio:false,
  plugins:{ legend:{ labels:{ color:isDark.value ? "#F3F4F6" : "#1F2937" } } },
  scales:{ x:{ ticks:{ color:isDark.value ? "#F3F4F6" : "#1F2937" } }, y:{ ticks:{ color:isDark.value ? "#F3F4F6" : "#1F2937" } } }
}));

async function loadOrders() {
  try {
    const res = await axios.get('http://localhost:3000/orders');
    orders.value = res.data.length ? res.data : [
      { status:"new", total:120, createdAt:"2025-11-01T10:00:00Z", employee:"Alice" },
      { status:"inProgress", total:80, createdAt:"2025-11-01T12:00:00Z", employee:"Bob" },
      { status:"done", total:150, createdAt:"2025-11-02T09:00:00Z", employee:"Alice" },
      { status:"done", total:200, createdAt:"2025-11-03T15:30:00Z", employee:"Charlie" }
    ];

    // Status
    statusChartData.value.datasets[0].data = [
      orders.value.filter(o => o.status==="new").length,
      orders.value.filter(o => o.status==="inProgress").length,
      orders.value.filter(o => o.status==="done").length
    ];

    // Revenue per day
    const dayMap = {};
    orders.value.forEach(o => { const d=new Date(o.createdAt).toLocaleDateString(); dayMap[d]=(dayMap[d]||0)+Number(o.total); });
    revenueDayChartData.value.labels = Object.keys(dayMap);
    revenueDayChartData.value.datasets[0].data = Object.values(dayMap);

    // Revenue per month
    const monthMap={};
    orders.value.forEach(o=>{ const d=new Date(o.createdAt); const m=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; monthMap[m]=(monthMap[m]||0)+Number(o.total); });
    revenueMonthChartData.value.labels=Object.keys(monthMap);
    revenueMonthChartData.value.datasets[0].data=Object.values(monthMap);

    // Top employees
    const empMap={};
    orders.value.filter(o=>o.status==="done").forEach(o=>{ const name=o.employee||"Unknown"; empMap[name]=(empMap[name]||0)+1; });
    topEmployeeChartData.value.labels=Object.keys(empMap);
    topEmployeeChartData.value.datasets[0].data=Object.values(empMap);

  } catch(err){ console.error(err); }
}

onMounted(loadOrders);
</script>

<style>
.card { background-color:#fff; border-radius:12px; padding:20px; box-shadow:0 4px 12px rgba(0,0,0,0.1); display:flex; flex-direction:column; }
.bg-gray-900 .card { background-color:#1f2937; color:#f3f4f6; }
.card-title { font-size:1.25rem; font-weight:600; margin-bottom:1rem; text-align:center; }
.card canvas { width:100% !important; height:300px !important; }
.card.md\:col-span-2 canvas { height:400px !important; }
.card:hover { transform: translateY(-4px); box-shadow: 0 6px 16px rgba(0,0,0,0.15); }
@media(max-width:768px){ .card canvas { height:250px !important; } }
</style>
