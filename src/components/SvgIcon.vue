<script setup>
import { computed } from 'vue';
const icons = import.meta.glob('../assets/icons/*.svg', {
  query: '?raw',
  eager: true,
  import: 'default',
});
const props = defineProps({
  iconClass: String,
  size: { type: Number, default: 24 },
});
const markup = computed(() =>
  icons['../assets/icons/' + props.iconClass + '.svg']
    ?.replaceAll('#F7F7F8', 'currentColor')
    .replace(/ id="icon\/[^"]*"/g, ''),
);
</script>
<template>
  <span
    aria-hidden="true"
    class="svg-icon"
    :style="{ width: size + 'px', height: size + 'px' }"
    v-html="markup"
  />
</template>
