<script setup>
import { Music2 } from '@lucide/vue';
defineProps({ art: Number });
</script>
<template>
  <span
    class="art"
    :class="{ blank: !(art >= 0) }"
    :style="
      art >= 0
        ? { '--x': (art % 3) * 50 + '%', '--y': Math.floor(art / 3) * 50 + '%' }
        : {}
    "
  >
    <Music2 v-if="!(art >= 0)" :size="19" />
  </span>
</template>
