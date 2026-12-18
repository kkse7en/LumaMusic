<script setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Player from './components/Player.vue';
import Toast from './components/Toast.vue';
import ContextMenu from './components/ContextMenu.vue';
import Dialogs from './components/Dialogs.vue';
import NowPlaying from './views/nowPlaying.vue';
import { ui, p, openDialog, source, addLyrics, notify } from './state';
import { sources } from './catalog';
const route = useRoute(),
  router = useRouter();
const nav = [
  ['home', '首页', 'home', '/'],
  ['explore', '发现', 'compass', '/explore'],
  ['library', '音乐库', 'library', '/library'],
  ['search', '搜索', 'search', '/search'],
];
const main = ref(),
  importer = ref(),
  folder = ref();
const flow = computed(() => route.name === 'coverflow');
const positions = new Map();
const direction = ref('forward');
const viewKey = computed(() =>
  ['library', 'explore', 'settings', 'coverflow'].includes(route.name)
    ? route.name
    : route.path,
);
let index = history.state?.position || 0;
router.beforeEach((to, from) => {
  if (main.value) positions.set(from.fullPath, main.value.scrollTop);
});
watch(
  () => route.fullPath,
  async (path) => {
    const to = history.state?.position || 0;
    direction.value = to < index ? 'backward' : 'forward';
    index = to;
    await nextTick();
    if (main.value) main.value.scrollTop = positions.get(path) ?? 0;
  },
);
function setSource(i) {
  source.value = i === 4 ? 0 : i;
  ui.dialog = '';
  if (i === 4) router.push('/library/local');
  else if (!['explore', 'search', 'home'].includes(route.name))
    router.push('/');
  notify('已切换至' + sources[i]);
}
function goBack() {
  if (ui.stage) ui.stage = '';
  else if (ui.back) router.back();
  else if (flow.value) router.replace('/library');
  else router.replace('/');
}
function search() {
  ui.stage = '';
  if (route.name === 'search')
    document.querySelector('.search-input')?.select();
  else router.push('/search');
}
function keyboard(e) {
  const ctrl = e.ctrlKey || e.metaKey;
  if (e.key === 'Escape') {
    if (ui.menu) ui.menu = null;
    else if (ui.dialog) ui.dialog = '';
    else if (ui.stage) ui.stage = '';
    else if (flow.value) goBack();
    else document.activeElement?.blur();
    return;
  }
  if (ui.dialog || e.isComposing) return;
  if (ctrl && ['KeyK', 'KeyF'].includes(e.code)) {
    e.preventDefault();
    search();
    return;
  }
  if (
    e.target.matches?.(
      'input:not([type=range]),textarea,select,[contenteditable=true]',
    )
  )
    return;
  const actions = ctrl
    ? {
        ArrowLeft: () => p.skip(-1),
        ArrowRight: () => p.skip(),
        ArrowUp: () => (p.volume = Math.min(1, p.volume + 0.05)),
        ArrowDown: () => (p.volume = Math.max(0, p.volume - 0.05)),
        KeyL: () => p.like(p.currentId),
        KeyO: () => importer.value.click(),
        Comma: () => router.push('/settings'),
      }
    : { Space: p.toggle };
  if (actions[e.code]) {
    e.preventDefault();
    if (!e.repeat || e.code.startsWith('Arrow')) actions[e.code]();
  }
}
onMounted(() => {
  ui.importer = importer.value;
  ui.folder = folder.value;
  window.addEventListener('keydown', keyboard);
  window.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.menu')) ui.menu = null;
  });
  window.addEventListener('resize', () => {
    ui.menu = null;
  });
});
async function filesChosen(files) {
  if (!files.length) return;
  if (p.importing) return notify('正在导入，请稍候');
  const lyrics = files.filter((f) => /\.lrc$/i.test(f.name));
  const audio = files.filter((f) => !lyrics.includes(f));
  if (audio.length) {
    await router.push('/library/local');
    if (!(await p.importFiles(audio))) return;
  }
  for (const file of lyrics) {
    const stem = file.name.slice(0, -4);
    const target = (file.webkitRelativePath || file.name).slice(0, -4);
    const song =
      p.library.find((t) => t.path?.replace(/\.[^.]+$/, '') === target) ||
      p.library.find((t) => t.filename?.replace(/\.[^.]+$/, '') === stem);
    if (song || (lyrics.length === 1 && !audio.length))
      await addLyrics(file, song || p.current);
    else notify('未找到同名歌曲 · ' + stem);
  }
}
</script>
<template>
  <div
    class="shell"
    @dragover.prevent
    @drop.prevent="filesChosen([...$event.dataTransfer.files])"
  >
    <div class="drag-region" :class="{ small: flow || ui.stage }" />
    <aside v-if="!flow" :inert="!!ui.stage || !!ui.dialog">
      <button class="brand" title="Luma Music" @click="$router.push('/')">
        <img src="./logo.svg?inline" alt="Luma Music" />
      </button>
      <nav>
        <button
          v-for="[id, label, icon, path] in nav"
          :key="id"
          :title="label"
          :aria-label="label"
          :class="{ chosen: route.name === id }"
          @click="id === 'search' ? search() : $router.push(path)"
        >
          <svg-icon :icon-class="icon" />
          <span>{{ label }}</span>
        </button>
      </nav>
      <button
        title="设置"
        class="gear"
        :class="{ chosen: route.name === 'settings' }"
        @click="$router.push('/settings')"
      >
        <svg-icon icon-class="gear" />
        <span>设置</span>
      </button>
      <button
        class="profile"
        title="切换音源"
        @click="openDialog('sources')"
        @contextmenu.prevent="openDialog('sources')"
      >
        <Art :art="25" />
        <i :class="'src' + source">
          <svg-icon icon-class="music" :size="12" />
        </i>
      </button>
    </aside>
    <main
      ref="main"
      :inert="!!ui.stage || !!ui.dialog"
      :class="{ flow }"
      @scroll.passive="ui.menu = null"
    >
      <header v-if="!flow">
        <button
          v-if="route.name !== 'home' || ui.back"
          title="后退"
          class="round"
          @click="goBack"
        >
          <svg-icon icon-class="chevron-left" />
        </button>
        <button
          v-if="ui.forward"
          title="前进"
          class="round"
          @click="$router.forward()"
        >
          <svg-icon icon-class="chevron-right" />
        </button>
        <button
          v-if="['home', 'explore', 'search'].includes(route.name)"
          class="source-btn"
          @click="openDialog('sources')"
        >
          <svg-icon icon-class="headphones" :size="18" />
          {{ sources[source] }}
          <svg-icon icon-class="chevron-down" :size="16" />
        </button>
      </header>
      <router-view v-slot="{ Component }">
        <transition :name="direction">
          <component :is="Component" :key="viewKey" class="page" />
        </transition>
      </router-view>
    </main>
    <Player :flow="flow" :inert="!!ui.dialog || !!ui.stage" />
    <transition name="stage">
      <NowPlaying v-if="ui.stage" :inert="!!ui.dialog" />
    </transition>
    <transition name="fade">
      <Dialogs v-if="ui.dialog" :key="ui.dialog" @source="setSource" />
    </transition>
    <ContextMenu />
    <Toast />
    <input
      hidden
      type="file"
      webkitdirectory
      multiple
      ref="folder"
      @change="
        filesChosen([...$event.target.files]);
        $event.target.value = '';
      "
    />
    <input
      hidden
      multiple
      type="file"
      class="files"
      ref="importer"
      accept="audio/*,.mp3,.ogg,.m4a,.flac,.wav,.lrc"
      @change="
        filesChosen([...$event.target.files]);
        $event.target.value = '';
      "
    />
  </div>
</template>
