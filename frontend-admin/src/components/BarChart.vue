<template>
  <canvas ref="canvas"></canvas>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from "vue";
// Ensure you are importing all necessary components
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";

// Register the required components globally for this context
Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

const props = defineProps({
  // Use a more specific type if possible, or keep Object if dynamic
  data: {
    type: Object,
    required: true,
  },
  options: {
    type: Object,
    default: () => ({}), // Use a factory function for default object props
  },
});

const canvas = ref(null);
let chart = null;

/**
 * 🚀 Initializes the Chart.js instance.
 */
const createChart = () => {
  if (canvas.value) {
    chart = new Chart(canvas.value, {
      type: "bar",
      data: props.data,
      options: props.options,
    });
  }
};

/**
 * 🗑️ Destroys the Chart.js instance to prevent memory leaks.
 */
const destroyChart = () => {
  if (chart) {
    chart.destroy();
    chart = null; // Important: set to null after destruction
  }
};

// --- Lifecycle Hooks ---

onMounted(() => {
  createChart();
});

// IMPORTANT: Clean up the chart when the component is unmounted
onUnmounted(() => {
  destroyChart();
});

// --- Watchers for Reactivity ---

// Watch the data prop for changes (deep watch is good for Chart.js data)
watch(
  () => props.data,
  (newData) => {
    if (chart && newData) {
      chart.data = newData;
      chart.update();
    }
  },
  { deep: true }
);

// New: Watch the options prop for changes.
// When options change, Chart.js usually requires a full update or re-render.
// The easiest way is to destroy and recreate the chart.
watch(
  () => props.options,
  (newOptions) => {
    if (chart && newOptions) {
      // 1. Destroy the old chart instance
      destroyChart();
      // 2. Create a new chart instance with the new options
      createChart();
    }
  },
  { deep: true }
);
</script>