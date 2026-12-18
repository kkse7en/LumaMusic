<script setup>
import { computed, ref, watch, nextTick, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { albums, artists, colors } from '../catalog';
import {
  p,
  personal,
  local,
  openDialog,
  savedOf,
  playList,
  ui,
  collectionMenu,
} from '../state';
const route = useRoute();
const tab = computed(() => route.params.tab || 'albums');
const savedLists = computed(() => [...personal.value, ...savedOf('playlist')]);
const tabs = computed(() => [
  ['songs', '歌曲', p.library.length],
  ['albums', '专辑', albums.length],
  ['playlists', '歌单', savedLists.value.length],
  ['artists', '艺人', artists.length],
  ['liked', '我喜欢的', p.liked.length],
  ['recent', '最近播放', p.recent.length],
  ['local', '本地音乐', local.value.length],
]);
const sort = ref('year'),
  active = ref(9),
  shelf = ref(),
  query = ref(''),
  onlySaved = ref(false);
const boxes = computed(() => {
  const items = tab.value === 'artists' ? artists : albums;
  return (
    onlySaved.value
      ? savedOf(tab.value === 'artists' ? 'artist' : 'album')
      : items
  )
    .slice()
    .sort((a, b) =>
      sort.value === 'year'
        ? a.year - b.year
        : a.name.localeCompare(b.name, 'zh-CN'),
    );
});
const selected = computed(
  () => boxes.value.find((a) => a.id === active.value) || boxes.value[0],
);
const songs = computed(() => {
  const ids =
    tab.value === 'recent'
      ? p.recent
      : tab.value === 'liked'
        ? p.liked
        : (tab.value === 'local' ? local.value : p.library).map((t) => t.id);
  return ids.filter((id) => {
    const t = p.get(id);
    return (
      t &&
      (t.name + ' ' + t.artist + ' ' + t.album)
        .toLowerCase()
        .includes(query.value.trim().toLowerCase())
    );
  });
});
const label = computed(() => tabs.value.find((t) => t[0] === tab.value)?.[1]);
watch(tab, () => {
  query.value = '';
  onlySaved.value = false;
  nextTick(reveal);
});
function reveal() {
  const el = shelf.value?.querySelector('.open');
  el?.scrollIntoView({
    behavior: 'smooth',
    block: 'nearest',
    inline: 'center',
  });
}
function choose(id) {
  active.value = id;
  nextTick(reveal);
}
function step(delta) {
  const list = boxes.value;
  const current = list.indexOf(selected.value);
  if (list[current + delta]) choose(list[current + delta].id);
}
onMounted(reveal);
</script>
<template>
  <div class="library">
    <div class="heading row-head">
      <div class="library-tabs">
        <button
          v-for="[key, title, count] in tabs"
          :class="{ selected: tab === key }"
          @click="$router.replace('/library/' + key)"
        >
          {{ title }}
          <small>{{ count }}</small>
        </button>
      </div>
      <button
        class="round big"
        title="封面流"
        @click="$router.push('/coverflow/' + tab)"
      >
        <svg-icon icon-class="coverflow" />
      </button>
    </div>
    <template v-if="tab === 'albums' || tab === 'artists'">
      <div class="heading tools">
        <div class="sort">
          <button :class="{ active: !onlySaved }" @click="onlySaved = false">
            全部
          </button>
          <button :class="{ active: onlySaved }" @click="onlySaved = true">
            {{ tab === 'albums' ? '已收藏' : '已关注' }}
          </button>
        </div>
        <div class="sort" v-if="tab === 'albums'">
          <button :class="{ active: sort === 'name' }" @click="sort = 'name'">
            标题 A–Z
          </button>
          <button :class="{ active: sort === 'year' }" @click="sort = 'year'">
            发行时间
          </button>
        </div>
      </div>
      <div v-if="!boxes.length" class="empty">
        暂无{{ label }}
        <button class="option" @click="$router.push('/explore?tab=' + tab)">
          去发现
        </button>
      </div>
      <CoverRow v-else-if="tab === 'artists'" :items="boxes" />
      <template v-else>
        <div
          class="records"
          ref="shelf"
          tabindex="0"
          @keydown.left.prevent="step(-1)"
          @keydown.right.prevent="step(1)"
        >
          <article
            v-for="album in boxes"
            :key="album.id"
            :style="{ '--tint': colors[album.art] }"
            :class="{ open: album === selected }"
            @contextmenu="collectionMenu($event, album)"
          >
            <button
              class="spine"
              @click="choose(album.id)"
              :aria-label="album.name"
            >
              <b>{{ album.name }}</b>
              <small>{{ album.artist }}</small>
              <Art :art="album.art" />
            </button>
            <div class="record">
              <button
                @click="$router.push('/album/' + album.id)"
                :title="'打开 ' + album.name"
              >
                <Art :art="album.art" />
              </button>
              <router-link :to="'/album/' + album.id" class="wide">
                {{ album.name }}
              </router-link>
              <div class="row">
                <router-link :to="'/artist/' + album.artistId">
                  {{ album.artist }}
                </router-link>
                <small>{{ album.year }}</small>
              </div>
              <div class="actions">
                <button
                  class="round"
                  :title="'播放' + album.name"
                  @click="playList(album)"
                >
                  <svg-icon
                    :icon-class="
                      p.context === album.name && p.playing ? 'pause' : 'play'
                    "
                  />
                </button>
                <button
                  class="round big"
                  title="更多"
                  @click="collectionMenu($event, album)"
                >
                  <svg-icon icon-class="more" />
                </button>
              </div>
            </div>
          </article>
        </div>
        <div class="timeline">
          <button
            v-for="album in boxes"
            @click="choose(album.id)"
            :class="{ selected: album === selected }"
            :title="album.name"
          >
            {{ sort === 'year' ? album.year : album.name[0] }}
          </button>
        </div>
      </template>
    </template>
    <template v-else-if="tab === 'playlists'">
      <div class="heading">
        <h2>我的歌单</h2>
        <button class="pill" @click="openDialog('new')">
          <svg-icon icon-class="plus" :size="18" />
          创建歌单
        </button>
      </div>
      <CoverRow :items="personal" subtitle />
      <CoverRow
        v-if="savedOf('playlist').length"
        title="收藏的歌单"
        :items="savedOf('playlist')"
        subtitle
      />
    </template>
    <template v-else>
      <div class="heading">
        <div class="actions">
          <button
            v-if="songs.length"
            class="pill"
            @click="playList({ ids: songs, name: label })"
          >
            <svg-icon icon-class="play" :size="18" />
            播放全部
          </button>
          <button
            v-if="tab === 'recent' && p.recent.length"
            class="option"
            @click="openDialog('recent')"
          >
            清空记录
          </button>
          <template v-if="tab === 'local'">
            <button
              class="pill"
              @click="ui.importer.click()"
              :disabled="!!p.importing"
            >
              <svg-icon icon-class="plus" :size="18" />
              导入音乐
            </button>
            <button
              class="option"
              @click="ui.folder.click()"
              :disabled="!!p.importing"
            >
              <svg-icon icon-class="folder" :size="18" />
              导入文件夹
            </button>
          </template>
        </div>
        <div class="filter">
          <svg-icon icon-class="search" :size="18" />
          <input placeholder="筛选歌曲" v-model="query" />
        </div>
      </div>
      <div v-if="p.importing" class="heading import-status">
        <span>
          正在导入 {{ p.importing.processed }} / {{ p.importing.total }}
        </span>
        <progress :value="p.importing.processed" :max="p.importing.total" />
        <button class="option" @click="p.importing.cancel = true">停止</button>
      </div>
      <TrackList :ids="songs" :label="label">
        <div class="empty">
          <svg-icon
            :icon-class="tab === 'local' ? 'folder' : 'music'"
            :size="40"
          />
          {{
            query
              ? '没有匹配的歌曲'
              : tab === 'local'
                ? '选择或拖入音频文件，可同时导入同名 LRC 歌词'
                : '这里还没有歌曲'
          }}
        </div>
      </TrackList>
    </template>
  </div>
</template>
<style scoped>
.actions {
  flex-wrap: wrap;
}
.import-status {
  background: var(--surface);
  padding: 10px 16px;
  border-radius: 16px;
}
.import-status progress {
  flex: 1;
  accent-color: var(--accent);
}
.library-tabs {
  display: flex;
  align-items: center;
  gap: clamp(15px, 2vw, 32px);
  flex: 1;
  overflow: auto;
}
.library-tabs button {
  flex: none;
  font: 700 clamp(15px, 1.36vw, 20px) var(--semi);
  color: var(--faint);
  white-space: nowrap;
  padding: 7px 0;
}
.library-tabs button:hover,
.library-tabs .selected {
  color: var(--ink);
}
.library-tabs small {
  font: 500 12px Archivo;
  color: var(--faint);
}
.row-head {
  margin-bottom: 30px;
}
.records {
  display: flex;
  align-items: end;
  overflow: auto;
  gap: 6px;
  height: calc(var(--height) + 4px);
  --height: clamp(400px, calc(100vh - 375px), 650px);
  --face: calc(var(--height) - 170px);
  color: #fff;
  overscroll-behavior-x: contain;
}
.records article {
  flex: 1 0 52px;
  min-width: 0;
  position: relative;
  background: var(--tint);
  height: 94%;
  border-radius: 10px;
  transition:
    flex-basis 0.5s cubic-bezier(0.2, 0.74, 0.1, 1),
    height 0.38s,
    border-radius 0.4s,
    filter 0.2s;
  overflow: hidden;
}
.records article.open {
  flex: 0 0 calc(var(--face) + 36px);
  height: 100%;
  border-radius: 18px;
}
.records article:not(.open):hover {
  height: 96%;
  filter: brightness(1.15);
}
.spine {
  position: absolute;
  inset: 0;
  writing-mode: vertical-rl;
  display: flex;
  justify-content: flex-start;
  padding: 16px 4px 6px;
  gap: 12px;
  transition: opacity 0.2s;
}
.spine b {
  font: 700 17px var(--semi);
}
.spine small {
  opacity: 0.76;
}
.spine .art {
  width: min(95%, 68px);
  border-radius: 6px;
  margin-top: auto;
}
.open .spine,
.records article:not(.open) .record {
  visibility: hidden;
  opacity: 0;
}
.record {
  padding: 18px;
  transition: opacity 0.28s 0.15s;
  width: calc(var(--face) + 36px);
}
.record > button {
  width: 100%;
  display: block;
  border-radius: 10px;
}
.record .wide {
  display: block;
  font-size: clamp(20px, 2vw, 30px);
  margin: 6px 0 3px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.record small {
  opacity: 0.68;
}
.record .actions {
  position: absolute;
  bottom: 16px;
  left: 18px;
}
.record .round {
  background: #fff;
  color: var(--tint);
  width: 50px;
  height: 50px;
}
.record .big {
  background: #ffffff20;
  color: #fff;
  width: 42px;
  height: 42px;
}
.timeline {
  display: flex;
  margin-top: 18px;
}
.timeline button {
  flex: 1;
  color: var(--faint);
  padding-top: 24px;
  position: relative;
  font-size: 11px;
}
.timeline button:before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  height: 8px;
  top: 10px;
  background: repeating-linear-gradient(
    90deg,
    currentColor 0 1px,
    transparent 1px 11px
  );
  opacity: 0.55;
}
.timeline button.selected {
  color: var(--ink);
}
.timeline .selected:after {
  content: '';
  position: absolute;
  top: 0;
  width: 2px;
  height: 18px;
  background: currentColor;
}
@media (max-height: 800px) {
  .row-head {
    margin-bottom: 12px;
  }
  .records {
    --height: clamp(335px, calc(100vh - 340px), 480px);
  }
  .timeline {
    margin-top: 8px;
  }
}
@media (max-width: 700px) {
  .records {
    --height: min(460px, 65vh);
  }
  .records article {
    flex-basis: 46px;
  }
  .records article.open {
    max-width: 78vw;
  }
  .record {
    max-width: 78vw;
  }
  .row-head {
    flex-wrap: nowrap;
    gap: 16px;
  }
  .library-tabs small {
    display: none;
  }
}
</style>
