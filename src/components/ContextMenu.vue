<script setup>
import { ref, watch, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { ui } from '../state';
const router = useRouter();
const menu = ref();
const position = ref({});
watch(
  () => ui.menu,
  async (value) => {
    if (!value) return;
    await nextTick();
    if (!menu.value) return;
    const largestHeight = window.innerHeight - menu.value.offsetHeight - 12;
    const largestWidth = window.innerWidth - menu.value.offsetWidth - 12;
    position.value = {
      top: Math.max(8, Math.min(value.y, largestHeight)) + 'px',
      left: Math.max(8, Math.min(value.x, largestWidth)) + 'px',
    };
    menu.value.focus({ preventScroll: true });
  },
);
function run(action) {
  ui.menu = null;
  if (typeof action === 'string') {
    ui.stage = '';
    router.push(action);
  } else action();
}
</script>
<template>
  <div
    v-if="ui.menu"
    ref="menu"
    class="menu"
    tabindex="-1"
    :style="position"
    @contextmenu.prevent
  >
    <button
      v-for="[icon, label, action] in ui.menu.items"
      :key="label"
      class="item"
      @click="run(action)"
    >
      <svg-icon :icon-class="icon" :size="18" />
      {{ label }}
    </button>
  </div>
</template>
<style lang="scss" scoped>
.context-menu {
  width: 100%;
  height: 100%;
  user-select: none;
}

.menu {
  position: fixed;
  min-width: 136px;
  max-width: 240px;
  list-style: none;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 6px 12px -4px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(0, 0, 0, 0.06);
  backdrop-filter: blur(12px);
  border-radius: 12px;
  box-sizing: border-box;
  padding: 6px;
  z-index: 1000;
  -webkit-app-region: no-drag;
  transition:
    background 125ms ease-out,
    opacity 125ms ease-out,
    transform 125ms ease-out;

  &:focus {
    outline: none;
  }
}

[data-theme='dark'] {
  .menu {
    background: rgba(36, 36, 36, 0.78);
    backdrop-filter: blur(16px) contrast(120%) brightness(60%);
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: 0 0 6px rgba(255, 255, 255, 0.08);
  }
  .menu .item:hover {
    color: var(--color-text);
  }
}

@supports (-moz-appearance: none) {
  .menu {
    background-color: var(--color-body-bg) !important;
  }
}

.menu {
  animation: appear 0.15s ease;
  min-width: 184px;
  max-height: calc(100dvh - 16px);
  overflow: auto;
}
.item {
  width: 100%;
  font-size: 14px;
  padding: 10px;
  justify-content: flex-start;
  gap: 12px;
  border-radius: 8px;
}
.item:hover {
  background: var(--hover);
}
</style>
