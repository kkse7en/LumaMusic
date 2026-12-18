<script setup>
import { computed, ref } from 'vue';
import { p, collectionMenu, pathOf, playList } from '../state';
const props = defineProps({ item: Object, alwaysShowShadow: Boolean });
const focus = ref(false);
const playing = computed(() => p.context === props.item.name && p.playing);
const radius = computed(() => (props.item.type === 'artist' ? '50%' : '12px'));
</script>
<template>
  <div
    class="cover"
    @mouseenter="focus = true"
    @mouseleave="focus = false"
    @contextmenu="collectionMenu($event, item)"
  >
    <div class="cover-container">
      <router-link :to="pathOf(item)" :aria-label="item.name">
        <Art :art="item.art" class="front" :style="{ borderRadius: radius }" />
      </router-link>
      <div class="shade">
        <button
          class="play-button"
          :title="(playing ? '暂停' : '播放') + item.name"
          @click.stop="playList(item)"
        >
          <svg-icon :icon-class="playing ? 'pause' : 'play'" :size="22" />
        </button>
      </div>
      <transition name="fade">
        <Art
          v-if="focus || alwaysShowShadow"
          :art="item.art"
          class="shadow"
          :style="{ borderRadius: radius }"
        />
      </transition>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.cover {
  position: relative;
  transition: transform 0.3s;
}
.cover-container {
  position: relative;
}
.front {
  border-radius: 0.75em;
  width: 100%;
  user-select: none;
  aspect-ratio: 1 / 1;
  border: 1px solid rgba(0, 0, 0, 0.04);
}

.shade {
  position: absolute;
  top: 0;
  height: 100%;
  width: 100%;
  pointer-events: none;
  background: transparent;
  display: flex;
  justify-content: center;
  align-items: center;
}
.play-button {
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  backdrop-filter: blur(8px);
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.08);
  height: 22%;
  width: 22%;
  border-radius: 50%;
  cursor: default;
  transition: 0.2s;
  .svg-icon {
    width: 50%;
    margin: {
      left: 4px;
    }
  }
  &:hover {
    background: rgba(255, 255, 255, 0.28);
  }
  &:active {
    transform: scale(0.94);
  }
}

.shadow {
  position: absolute;
  top: 12px;
  height: 100%;
  width: 100%;
  filter: blur(16px) opacity(0.6);
  transform: scale(0.92, 0.96);
  z-index: -1;
  width: 100%;
  border-radius: 0.75em;
  aspect-ratio: 1 / 1;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from, .fade-leave-to /* .fade-leave-active below version 2.1.8 */ {
  opacity: 0;
}

.cover {
  isolation: isolate;
}
.cover-container > a {
  display: block;
}
.shade {
  justify-content: flex-end;
  align-items: flex-end;
  padding: 10px;
}
.play-button {
  width: 42px;
  height: 42px;
  pointer-events: auto;
  opacity: 0;
  transform: scale(0.82);
  background: rgba(20, 20, 22, 0.65);
  cursor: pointer;
}
.cover:hover .play-button,
.cover:focus-within .play-button {
  opacity: 1;
  transform: scale(1);
}
.cover:hover .play-button:hover {
  background: rgba(20, 20, 22, 0.9);
  transform: scale(1.08);
}
.cover:hover .play-button:active {
  transform: scale(0.95);
}
@media (hover: none) {
  .play-button {
    opacity: 1;
    transform: none;
    width: 32px;
    height: 32px;
  }
}
</style>
