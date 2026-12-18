<script setup>
import {
  ref,
  computed,
  onMounted,
  onBeforeUnmount,
  watch,
  nextTick,
} from 'vue';
import Cover from './Cover.vue';
import { pathOf } from '../state';
const props = defineProps({
  items: Array,
  title: String,
  link: String,
  shelf: Boolean,
  subtitle: Boolean,
});
const row = ref(),
  width = ref(0),
  height = ref(innerHeight),
  prev = ref(false),
  next = ref(false);
const gap = 16;
const rowStyles = computed(() => {
  const w = width.value;
  const min =
    w < 600
      ? 130
      : !props.shelf
        ? 180
        : Math.min(180, Math.max(116, (height.value - 660) * 0.48 + 116));
  const cols = Math.max(2, Math.floor((w + gap) / (min + gap)));
  return {
    '--card': Math.floor((w - gap * cols) / (cols + 0.5)) + 'px',
    '--cols': cols,
  };
});
function update() {
  const el = row.value;
  if (!el) return;
  width.value = el.clientWidth;
  height.value = innerHeight;
  prev.value = el.scrollLeft > 1;
  next.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
}
function page(dir) {
  const el = row.value;
  if (!el.firstElementChild) return;
  const step = el.firstElementChild.offsetWidth + gap;
  el.scrollBy({
    left: dir * Math.max(1, Math.floor(el.clientWidth / step)) * step,
    behavior: 'smooth',
  });
}
const observer = new ResizeObserver(() => {
  update();
  nextTick(update);
});
onMounted(() => {
  observer.observe(row.value);
  observer.observe(document.querySelector('main'));
  update();
  nextTick(update);
});
watch(
  () => props.items,
  () => nextTick(update),
);
onBeforeUnmount(() => observer.disconnect());
</script>
<template>
  <section class="shelf">
    <div v-if="title" class="heading">
      <router-link v-if="link" :to="link">
        <h2>{{ title }}</h2>
      </router-link>
      <h2 v-else>{{ title }}</h2>
      <div v-if="shelf" class="actions">
        <button
          class="round"
          title="上一页"
          :disabled="!prev"
          @click="page(-1)"
        >
          <svg-icon icon-class="chevron-left" :size="18" />
        </button>
        <button class="round" title="下一页" :disabled="!next" @click="page(1)">
          <svg-icon icon-class="chevron-right" :size="18" />
        </button>
      </div>
    </div>
    <div
      ref="row"
      class="cover-row"
      :class="{ strip: shelf }"
      :style="rowStyles"
      @scroll.passive="update"
    >
      <div
        v-for="item in items"
        :key="pathOf(item)"
        class="item"
        :class="{ artist: item.type === 'artist' }"
      >
        <Cover :item="item" />
        <div class="text">
          <div class="title">
            <router-link :to="pathOf(item)">{{ item.name }}</router-link>
          </div>
          <div v-if="subtitle && item.type !== 'artist'" class="info">
            <router-link v-if="item.artistId" :to="'/artist/' + item.artistId">
              {{ item.artist }}
            </router-link>
            <span v-else>{{ item.desc }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
<style lang="scss" scoped>
.cover-row {
  display: grid;
}

.item {
  color: var(--color-text);
  .text {
    margin-top: 8px;
    .title {
      font-size: 15px;
      font-weight: 500;
      line-height: 20px;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
      word-break: break-all;
    }
    .info {
      font-size: 12px;
      opacity: 0.68;
      line-height: 18px;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
      word-break: break-word;
    }
  }
}

.item.artist {
  display: flex;
  flex-direction: column;
  text-align: center;

  .title {
    margin-top: 4px;
  }
}

@media (max-width: 834px) {
  .item .text .title {
    font-size: 14px;
  }
}

.cover-row {
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  gap: 28px 16px;
}
.cover-row.strip {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding: 4px 0 12px;
  margin: -4px 0 -12px;
  scrollbar-width: none;
  overscroll-behavior-x: contain;
}
.strip .item {
  flex: 0 0 var(--card);
  scroll-snap-align: start;
}
.item {
  min-width: 0;
}
.info {
  margin-top: 4px;
}
.heading a:hover {
  text-decoration: none;
  color: var(--accent);
}
</style>
