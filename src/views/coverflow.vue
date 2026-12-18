<script setup>
import { computed, ref, onMounted, onBeforeUnmount, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { artists, albums, colors } from '../catalog';
import { p, ui, personal, savedOf, playList, pathOf } from '../state';
const route = useRoute(),
  router = useRouter();
const tabs = {
  songs: '歌曲',
  albums: '专辑',
  playlists: '歌单',
  artists: '艺人',
};
const tab = computed(() =>
  tabs[route.params.tab] ? route.params.tab : 'songs',
);
const items = computed(
  () =>
    ({
      albums,
      artists,
      playlists: [...personal.value, ...savedOf('playlist')],
      songs: p.library,
    })[tab.value],
);
const index = ref(0),
  drag = ref(0),
  dragging = ref(false),
  scale = ref(1);
const current = computed(() => items.value[index.value] || items.value[0]);
const same = computed(() =>
  tab.value === 'songs'
    ? p.currentId === current.value.id
    : current.value.ids.includes(p.currentId),
);
function resize() {
  scale.value = Math.max(
    0.45,
    Math.min(innerHeight / 900, innerWidth / 780, 2.5),
  );
}
function select(i) {
  index.value = Math.max(0, Math.min(items.value.length - 1, i));
}
function init() {
  select(
    tab.value === 'songs'
      ? items.value.findIndex((i) => p.currentId === i.id)
      : Math.floor(items.value.length / 2),
  );
}
function move(n) {
  select(index.value + n);
}
function style(i) {
  const d = i - index.value + drag.value,
    ad = Math.abs(d),
    k = Math.min(ad, 1);
  const x = Math.sign(d) * (k * 420 + Math.max(ad - 1, 0) * 165);
  return {
    transform:
      'translate3d(' +
      x * scale.value +
      'px,0,' +
      -k * 745 * scale.value +
      'px) rotateY(' +
      -Math.sign(d) * 75 * k +
      'deg)',
    '--shade': Math.min(0.08 * ad, 0.48),
    zIndex: 100 - Math.round(ad * 10),
  };
}
const visible = computed(() => {
  const center = Math.round(index.value - drag.value);
  const start = Math.max(0, center - 10);
  return items.value
    .slice(start, center + 11)
    .map((item, i) => ({ item, i: i + start }));
});
function open(i) {
  if (moved) {
    moved = false;
    return;
  }
  if (i !== index.value) return select(i);
  if (same.value) p.toggle();
  else if (tab.value === 'songs')
    p.play(
      current.value.id,
      items.value.map((t) => t.id),
      '封面流',
    );
  else playList(current.value);
}
function detail() {
  if (tab.value === 'songs') {
    if (current.value.albumId) router.push('/album/' + current.value.albumId);
    else {
      open(index.value);
      ui.stage = 'playing';
    }
  } else router.push(pathOf(current.value));
}
let startX = 0,
  moved = false,
  lastWheel = 0;
function down(e) {
  if (e.button !== 0) return;
  startX = e.clientX;
  moved = false;
  dragging.value = true;
}
function motion(e) {
  if (!dragging.value) return;
  const dx = e.clientX - startX;
  if (Math.abs(dx) > 5) moved = true;
  drag.value = Math.min(
    index.value,
    Math.max(index.value - items.value.length + 1, dx / (120 * scale.value)),
  );
}
function up() {
  if (!dragging.value) return;
  dragging.value = false;
  select(Math.round(index.value - drag.value));
  drag.value = 0;
}
function wheel(e) {
  if (performance.now() - lastWheel < 145) return;
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  if (Math.abs(delta) > 2) {
    move(Math.sign(delta));
    lastWheel = performance.now();
  }
}
function keyboard(e) {
  if (ui.dialog || ui.stage || e.ctrlKey || e.target.matches?.('input')) return;
  if (e.key === 'ArrowRight') move(1);
  if (e.key === 'ArrowLeft') move(-1);
  if (e.key === 'Enter' && e.target === document.body) open(index.value);
}
watch(tab, init);
watch(
  () => items.value.length,
  () => select(index.value),
);
onMounted(() => {
  resize();
  init();
  window.addEventListener('resize', resize);
  window.addEventListener('keydown', keyboard);
  window.addEventListener('pointermove', motion);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
});
onBeforeUnmount(() => {
  window.removeEventListener('resize', resize);
  window.removeEventListener('keydown', keyboard);
  window.removeEventListener('pointermove', motion);
  window.removeEventListener('pointerup', up);
  window.removeEventListener('pointercancel', up);
});
</script>
<template>
  <div
    class="coverflow dark-surface"
    :style="{ '--s': scale, '--background': colors[current?.art] || '#44445e' }"
    @wheel.prevent="wheel"
  >
    <div class="tabs">
      <button
        v-for="(title, key) in tabs"
        :class="{ selected: tab === key }"
        @click="$router.replace('/coverflow/' + key)"
      >
        {{ title }}
      </button>
    </div>
    <div class="stage-view" :class="{ dragging }" @pointerdown="down">
      <button
        v-for="{ item, i } in visible"
        class="disc"
        :key="tab + i"
        :style="style(i)"
        :title="item.name"
        @click="open(i)"
      >
        <Art :art="item.art" />
        <span v-if="index === i" class="play">
          <svg-icon
            :icon-class="same && p.playing ? 'pause' : 'play'"
            :size="34"
          />
        </span>
      </button>
    </div>
    <div class="name" v-if="current">
      <button
        title="上一个"
        class="round"
        @click="move(-1)"
        :disabled="index === 0"
      >
        <svg-icon icon-class="chevron-left" />
      </button>
      <button class="title" @click="detail">
        <b>{{ current.name }}</b>
        <small>{{ current.artist || current.desc }}</small>
      </button>
      <button
        title="下一个"
        class="round"
        @click="move(1)"
        :disabled="index === items.length - 1"
      >
        <svg-icon icon-class="chevron-right" />
      </button>
    </div>
  </div>
</template>
<style scoped>
.coverflow {
  height: 100dvh;
  overflow: hidden;
  position: relative;
  color: white;
  background: linear-gradient(transparent, black 81%), var(--background);
  transition: background-color 0.45s;
  --size: calc(487.2px * var(--s));
  --y: max(84px, calc(46.18vh - var(--size)/2));
  padding: 0;
}
.tabs {
  width: max-content;
  position: absolute;
  top: max(16px, 3.1vh);
  left: 50%;
  transform: translateX(-50%);
  z-index: 5;
}
.tabs button {
  background: #ffffff18;
  color: #fff;
}
.tabs .selected {
  background: white;
  color: #111;
}
.stage-view {
  position: absolute;
  top: var(--y);
  left: 0;
  width: 100%;
  height: var(--size);
  perspective: calc(2000px * var(--s));
  transform-style: preserve-3d;
  touch-action: none;
  cursor: grab;
}
.disc {
  position: absolute;
  left: calc(50% - var(--size) / 2);
  width: var(--size);
  height: var(--size);
  display: block;
  transition: transform 0.47s cubic-bezier(0.2, 0.8, 0.25, 1);
  -webkit-box-reflect: below 0 linear-gradient(transparent 82%, #0004);
}
.disc .art {
  width: 100%;
  border-radius: 2px;
}
.disc:after {
  content: '';
  position: absolute;
  inset: 0;
  background: black;
  opacity: var(--shade);
  pointer-events: none;
}
.dragging .disc {
  transition: none;
  cursor: grabbing;
}
.play {
  position: absolute;
  left: 50%;
  top: 50%;
  border-radius: 50%;
  background: white;
  color: #111;
  width: clamp(60px, 9vh, 96px);
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  transform: translate(-50%, -50%);
  transition: scale 0.2s;
}
.name {
  position: absolute;
  top: calc(var(--y) + var(--size) + 2.4vh);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 26px;
  align-items: center;
  white-space: nowrap;
  justify-content: center;
  width: 90%;
}
.title {
  text-shadow: 0 2px 12px #000a;
  flex-direction: column;
  max-width: 68%;
  display: grid;
  text-align: center;
}
.title b {
  font: 900 clamp(19px, 3.1vh, 36px) var(--wide);
  overflow: hidden;
  text-overflow: ellipsis;
}
.title small {
  color: #fff9;
}
</style>
