<template>
  <canvas ref="canvas"></canvas>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from "vue";
import {
  Chart,
  DoughnutController,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

// Register the required elements
Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

const props = defineProps({
  data: {
    type: Object,
    required: true,
  },
  options: {
    type: Object,
    default: () => ({}), // Use a factory function for default object properties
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
      type: "doughnut",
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
    chart = null; // Reset the reference
  }
};

// --- Lifecycle Hooks ---

onMounted(() => {
  createChart();
});

// IMPORTANT: Clean up the chart when the component is unmounted to prevent memory leaks
onUnmounted(() => {
  destroyChart();
});

// --- Watchers for Reactivity ---

// Watch the data prop for changes and update the chart
watch(
  () => props.data,
  (newData) => {
    if (chart && newData) {
      chart.data = newData;
      chart.update(); // Update the existing chart instance
    }
  },
  { deep: true }
);

// Watch the options prop for changes. Options changes usually require a re-render.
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