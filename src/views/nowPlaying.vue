<script setup>
import { ref, computed, watch, nextTick } from 'vue';
import {
  p,
  ui,
  lyrics,
  activeLine,
  addLyrics,
  notes,
  notify,
  user,
  trackMenu,
} from '../state';
import { colors } from '../catalog';
import Player from '../components/Player.vue';
const tabs = {
  playing: '正在播放',
  notes: '听歌笔记',
  queue: '播放队列',
  similar: '相似歌曲',
};
const current = computed(() => p.current);
const big = computed(() => ui.stage === 'playing' && !lyrics.value.length);
const allNotes = computed(() => notes.value[current.value.id] || []);
const field = ref(''),
  lyricInput = ref(),
  list = ref();
const similar = computed(() =>
  p.library
    .filter((s) => s.id !== current.value.id)
    .sort(
      (a, b) =>
        Number(b.source === current.value.source) -
        Number(a.source === current.value.source),
    )
    .slice(0, 10)
    .map((s) => s.id),
);
function add() {
  if (!field.value.trim()) return;
  notes.value[current.value.id] = [
    { content: field.value.trim(), at: new Date().toLocaleString('zh-CN') },
    ...allNotes.value,
  ];
  field.value = '';
  p.chime();
}
watch(
  () => p.currentId,
  () => (field.value = ''),
);
watch(
  [activeLine, () => ui.stage, lyrics],
  async () => {
    await nextTick();
    if (list.value)
      list.value.children[Math.max(0, activeLine.value)]?.scrollIntoView({
        block: 'center',
        behavior: 'smooth',
      });
  },
  { immediate: true },
);
</script>
<template>
  <div
    class="stage-screen dark-surface"
    :style="{ '--tone': colors[current.art] || '#363450' }"
  >
    <div class="tabs">
      <button
        v-for="(name, key) in tabs"
        :class="{ selected: ui.stage === key }"
        @click="ui.stage = key"
      >
        {{ name }}
      </button>
    </div>
    <div class="stage-body" :class="{ details: ui.stage !== 'playing', big }">
      <div class="stage-meta" :key="current.id">
        <span v-if="p.context" class="context">来自 {{ p.context }}</span>
        <h2 class="wide">
          <router-link v-if="current.albumId" :to="'/album/' + current.albumId">
            {{ current.name }}
          </router-link>
          <span v-else>{{ current.name }}</span>
        </h2>
        <ArtistsInLine
          :artists="[{ id: current.artistId, name: current.artist }]"
        />
        <span v-if="big" class="extra">
          <span class="bars" :class="{ rest: !p.playing || p.muted }">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
          {{ current.album }}
        </span>
      </div>
      <div class="panel" :key="ui.stage" @scroll="ui.menu = null">
        <template v-if="ui.stage === 'playing'">
          <div class="lines" v-if="lyrics.length" ref="list" :key="current.id">
            <button
              v-for="(line, i) in lyrics"
              :key="line.time"
              :class="{ active: i === Math.max(0, activeLine) }"
              @click="p.seek(line.time)"
            >
              <span>{{ line.content }}</span>
              <small v-if="line.translation">{{ line.translation }}</small>
            </button>
          </div>
          <button class="lyrics-load" @click="lyricInput.click()">
            <svg-icon icon-class="folder" :size="17" />
            {{ lyrics.length ? '更换歌词' : '导入歌词' }}
          </button>
          <input
            type="file"
            hidden
            ref="lyricInput"
            accept=".lrc"
            @change="
              addLyrics($event.target.files[0], current);
              $event.target.value = '';
            "
          />
        </template>
        <template v-if="ui.stage === 'queue'">
          <div class="heading">
            <h2>播放队列 · {{ p.queue.length }}</h2>
            <button
              class="option"
              @click="
                p.queue = [current.id];
                notify('已清空其他歌曲');
              "
            >
              清空其他
            </button>
          </div>
          <TrackList :ids="p.queue" queue compact />
        </template>
        <TrackList
          v-if="ui.stage === 'similar'"
          :ids="similar"
          label="相似歌曲"
          compact
        />
        <template v-if="ui.stage === 'notes'">
          <form @submit.prevent="add">
            <textarea
              v-model="field"
              placeholder="写下这一刻的感受…"
              maxlength="500"
            />
            <button class="pill" :disabled="!field.trim()">保存笔记</button>
          </form>
          <article v-for="(n, i) in allNotes">
            <small>{{ user }} · {{ n.at }}</small>
            <button @click="allNotes.splice(i, 1)" title="删除笔记">
              <svg-icon icon-class="trash" :size="17" />
            </button>
            <p>{{ n.content }}</p>
          </article>
          <p v-if="!allNotes.length" class="empty">笔记仅保存在当前设备</p>
        </template>
      </div>
      <div class="album" @contextmenu="trackMenu($event, current)">
        <transition name="fade">
          <Art :key="current.id" :art="current.art" />
        </transition>
      </div>
    </div>
    <Player full />
  </div>
</template>
<style scoped>
.stage-screen {
  position: fixed;
  inset: 0;
  z-index: 40;
  background: color-mix(in srgb, var(--tone) 87%, black);
  color: white;
  transition: background-color 1.2s ease-in-out;
  --muted: #fffb;
  --raised: #ffffff16;
  --hover: #ffffff26;
  --surface: #ffffff16;
  --accent: #fff;
}
.tabs {
  justify-content: center;
  margin: 30px auto 0;
  position: relative;
  z-index: 1;
  width: max-content;
}
.desktop .tabs {
  margin-top: 50px;
}
.tabs button,
.option {
  color: white;
}
.tabs .selected,
.pill {
  color: #101014;
  background: white;
}
.stage-body {
  position: absolute;
  inset: 12vh 40px 140px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
.stage-meta {
  width: 54%;
  margin-bottom: 18px;
  flex: none;
}
.stage-meta .wide {
  font-size: clamp(21px, 1.6vw, 28px);
  margin: 6px 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.stage-meta {
  animation: appear 0.28s;
}
.stage-meta > span {
  opacity: 0.82;
}
.big .stage-meta {
  margin-block: auto;
}
.big .stage-meta .wide {
  font-size: clamp(36px, 4.4vw, 64px);
  line-height: 1.1;
  white-space: normal;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  margin: 8px 0 14px;
}
.big .stage-meta .context {
  font-size: 18px;
}
.big .artist-in-line {
  font: 700 24px var(--semi);
}
.extra {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 28px;
  color: #fffc;
  font-size: 15px;
}
.big .panel {
  flex: 0;
}
.stage-meta .artist-in-line {
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
  white-space: nowrap;
}
.album {
  position: absolute;
  top: 0;
  right: -7%;
  width: min(64vh, 46vw);
  aspect-ratio: 1;
  transform: rotate(6deg);
  transition: all 0.5s cubic-bezier(0.22, 0.76, 0.24, 1);
}
.album .art {
  position: absolute;
  inset: 0;
  width: 100%;
  border-radius: 5%;
  box-shadow: 0 30px 60px #0004;
}
.details .album {
  right: 4%;
  top: 7%;
  width: min(50vh, 36vw);
  transform: none;
}
.panel {
  flex: 1;
  width: 55%;
  overflow: auto;
  min-height: 0;
  animation: appear 0.25s;
}
.panel .heading {
  position: sticky;
  top: 0;
  z-index: 2;
  background: color-mix(in srgb, var(--tone) 87%, black);
  padding: 10px 0;
  margin: 0;
  transition: background-color 1.2s ease-in-out;
}
.lyrics-load {
  position: absolute;
  bottom: -10px;
  opacity: 0.7;
}
.lyrics-load:hover {
  opacity: 1;
}
.lines {
  height: 94%;
  overflow: auto;
  mask-image: linear-gradient(transparent, #000 18% 82%, transparent);
  padding: 0 10px 0 0;
  overscroll-behavior: contain;
}
.lines:before,
.lines:after {
  content: '';
  display: block;
  height: 50%;
}
.lines button {
  display: block;
  width: 100%;
  text-align: left;
  font: 900 clamp(24px, 3vw, 42px)/1.2 var(--wide);
  overflow-wrap: anywhere;
  opacity: 0.43;
  transition: opacity 0.32s;
  padding: 12px 0;
}
.lines button > * {
  display: block;
  transform-origin: left center;
  transform: scale(0.59);
  transition: transform 0.38s cubic-bezier(0.2, 0.8, 0.3, 1);
}
.lines button small {
  font: 600 clamp(14px, 1.35vw, 18px)/1.4 var(--semi);
  opacity: 0.78;
  transform: scale(0.8);
  margin-top: 5px;
}
.lines button.active {
  opacity: 1;
}
.lines button.active > * {
  transform: none;
}
.lines button:hover {
  opacity: 1;
}
form {
  background: #0002;
  border-radius: 20px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: end;
}
textarea {
  width: 100%;
  height: 88px;
  resize: none;
  font-size: 16px;
}
textarea::placeholder {
  color: #fff9;
}
article {
  padding: 18px;
  border-bottom: 1px solid #fff3;
}
article button {
  float: right;
}
article p {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  margin-top: 9px;
}
@media (max-width: 760px) {
  .stage-screen .tabs {
    margin-top: 18px;
    gap: 4px;
  }
  .stage-screen .tabs button {
    padding: 0 10px;
    font-size: 12px;
  }
  .stage-body {
    inset: 90px 18px 110px;
  }
  .album {
    width: min(60vw, 32vh);
    top: 0;
    right: 20%;
    transform: none;
  }
  .stage-body:not(.details) .stage-meta {
    margin-top: min(65vw, 35vh);
    width: 100%;
  }
  .details .album {
    display: none;
  }
  .panel,
  .stage-meta {
    width: 100%;
  }
  .stage-body.big {
    justify-content: center;
  }
  .big .stage-meta .wide {
    font-size: clamp(24px, 7vw, 36px);
  }
  .big .artist-in-line {
    font-size: 18px;
  }
  .extra {
    margin-top: 12px;
  }
  .big .stage-meta .context {
    font-size: 14px;
  }
}
</style>
