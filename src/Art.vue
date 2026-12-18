<script setup>
import { computed } from 'vue';
const props = defineProps({ art: [Number, String] });
const style = computed(() => {
  const id = props.art;
  if (typeof id === 'string' && id.startsWith('blob:'))
    return {
      backgroundImage: 'url("' + id + '")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  if (!(id >= 0)) return {};
  return {
    backgroundPosition:
      (id % 3) * 50 + '% ' + Math.floor((id % 9) / 3) * 50 + '%',
  };
});
</script>
<template>
  <span
    class="art"
    :class="art >= 0 ? 'album-art-' + Math.floor(art / 9) : null"
    :style="style"
  >
    <svg-icon
      v-if="!style.backgroundImage && !style.backgroundPosition"
      icon-class="music"
    />
  </span>
</template>
