<script setup>
import { ref, computed } from 'vue';
import {
  p,
  ui,
  trackMenu,
  notify,
  activeLine,
  lyrics,
  showWords,
} from '../state';
import { clock } from '../catalog';
defineProps({ full: Boolean, flow: Boolean });
const hover = ref(null);
const current = computed(() => p.current);
const liked = computed(() => p.liked.includes(current.value.id));
function inspect(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  hover.value = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
}
function repeat() {
  p.repeat = (p.repeat + 1) % 3;
  notify(['关闭循环', '列表循环', '单曲循环'][p.repeat]);
}
function volume(delta) {
  p.muted = false;
  p.volume = Math.min(
    1,
    Math.max(0, Math.round((p.volume + delta) * 100) / 100),
  );
}
</script>
<template>
  <div class="dock" :class="{ full, flow }">
    <footer>
      <button
        v-if="full || flow"
        class="segment collapse"
        title="收起"
        @click="
          full
            ? (ui.stage = '')
            : ui.back
              ? $router.back()
              : $router.replace('/library')
        "
      >
        <svg-icon icon-class="chevron-down" />
      </button>
      <div
        class="segment now"
        v-if="!full"
        @contextmenu="trackMenu($event, current)"
      >
        <button
          class="now-title"
          title="正在播放"
          @click="ui.stage = 'playing'"
        >
          <Art :art="current.art" :key="current.id" />
          <svg-icon icon-class="chevron-up" />
          <span class="meta">
            <b>{{ current.name }}</b>
            <small>{{ current.artist }}</small>
          </span>
        </button>
        <button
          class="heart"
          :class="{ liked }"
          :title="liked ? '取消喜欢' : '喜欢'"
          @click="p.like(current.id)"
        >
          <svg-icon :icon-class="liked ? 'heart-filled' : 'heart'" :size="20" />
        </button>
      </div>
      <div
        class="segment progress"
        :style="{
          '--filled': (p.elapsed / (current.duration || 1)) * 100 + '%',
        }"
        @pointermove="inspect"
        @pointerleave="hover = null"
      >
        <span
          v-if="hover !== null"
          class="time-tip"
          :style="{ left: hover * 100 + '%' }"
        >
          {{ clock(hover * current.duration) }}
        </span>
        <small>{{ clock(p.elapsed) }}</small>
        <span
          class="lyric"
          v-if="(hover !== null || showWords) && activeLine >= 0"
        >
          {{ lyrics[activeLine]?.content }}
        </span>
        <small>{{ clock(current.duration) }}</small>
        <input
          type="range"
          aria-label="播放进度"
          min="0"
          :max="current.duration || 1"
          step=".05"
          :value="p.elapsed"
          @input="p.seek($event.target.value)"
        />
      </div>
      <button
        class="segment mode"
        :class="{ active: p.shuffle }"
        title="随机播放"
        @click="
          p.shuffle = !p.shuffle;
          notify(p.shuffle ? '随机播放' : '顺序播放');
        "
      >
        <svg-icon icon-class="shuffle" />
      </button>
      <div class="segment transport">
        <button title="上一首" @click="p.skip(-1)">
          <svg-icon icon-class="previous" />
        </button>
        <button
          class="toggle"
          :title="p.playing ? '暂停' : '播放'"
          @click="p.toggle"
        >
          <svg-icon :icon-class="p.playing ? 'pause' : 'play'" :size="28" />
        </button>
        <button title="下一首" @click="p.skip()">
          <svg-icon icon-class="next" />
        </button>
      </div>
      <button
        class="segment mode"
        :class="{ active: p.repeat }"
        title="循环模式"
        @click="repeat"
      >
        <svg-icon :icon-class="p.repeat === 2 ? 'repeat-one' : 'repeat'" />
      </button>
      <button
        v-if="full"
        class="segment heart"
        :class="{ liked }"
        :title="liked ? '取消喜欢' : '喜欢'"
        @click="p.like(current.id)"
      >
        <svg-icon :icon-class="liked ? 'heart-filled' : 'heart'" />
      </button>
      <div
        class="segment volume"
        :style="{ '--level': (p.muted ? 0 : p.volume * 100) + '%' }"
        @wheel.prevent="volume($event.deltaY > 0 ? -0.05 : 0.05)"
      >
        <input
          type="range"
          aria-label="音量"
          min="0"
          max="1"
          step=".01"
          v-model.number="p.volume"
          @input="p.muted = false"
        />
        <small>{{ p.muted ? 0 : Math.round(p.volume * 100) }}</small>
        <button
          :title="p.muted ? '取消静音' : '静音'"
          @click="p.muted = !p.muted"
        >
          <svg-icon :icon-class="p.muted || !p.volume ? 'mute' : 'volume'" />
        </button>
      </div>
      <button
        class="segment queue"
        v-if="!full"
        title="播放队列"
        @click="ui.stage = 'queue'"
      >
        <svg-icon icon-class="queue" />
      </button>
    </footer>
  </div>
</template>
<style scoped>
.dock {
  pointer-events: none;
  position: fixed;
  left: var(--rail);
  right: 0;
  bottom: 0;
  padding: 0 16px 16px;
  display: flex;
  justify-content: center;
  z-index: 20;
  background: linear-gradient(transparent, var(--bg));
  height: 116px;
  align-items: end;
}
footer {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  pointer-events: auto;
  max-width: 100%;
}
.segment {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 64px;
  width: 52px;
  border-radius: 22px;
  background: var(--floating);
  box-shadow: var(--shadow);
  position: relative;
  transition:
    background 0.16s,
    transform 0.16s;
}
.segment:not(.transport):hover {
  background-color: var(--raised);
}
.now {
  width: clamp(168px, 20vw, 264px);
  padding: 8px;
  justify-content: space-between;
}
.now-title {
  flex: 1;
  min-width: 0;
  gap: 12px;
  justify-content: flex-start;
  text-align: left;
  position: relative;
}
.now .art {
  width: 48px;
  border-radius: 14px;
  animation: appear 0.3s;
}
.now-title > .svg-icon {
  position: absolute;
  top: 0;
  left: 0;
  box-sizing: content-box;
  background: #0007;
  padding: 12px;
  color: white;
  border-radius: 14px;
  opacity: 0;
  transition: 0.2s;
}
.now-title:hover > .svg-icon {
  opacity: 1;
}
.meta {
  min-width: 0;
  display: grid;
  gap: 5px;
}
.meta > * {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.meta b {
  font: 700 15px var(--semi);
}
.meta small {
  color: var(--muted);
  font-size: 12px;
}
.heart {
  flex: none;
  width: 35px;
  height: 38px;
}
.heart:hover {
  transform: scale(1.1);
}
.liked {
  color: #ff5c7a;
}
.progress {
  padding: 0 14px;
  width: min(23vw, 300px);
  justify-content: space-between;
  gap: 10px;
  font-variant-numeric: tabular-nums;
  border-radius: 22px;
  isolation: isolate;
}
.progress:before,
.volume:before {
  content: '';
  position: absolute;
  inset: 0;
  clip-path: inset(0 calc(100% - var(--filled)) 0 0);
  background: var(--fill);
  pointer-events: none;
  border-radius: inherit;
  z-index: -1;
}
.progress input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: ew-resize;
}
.progress input:focus-visible {
  opacity: 0.01;
}
.progress small {
  font-size: 12px;
  font-weight: 600;
}
.progress small:last-of-type {
  opacity: 0.6;
}
.lyric {
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.time-tip {
  background: var(--hover);
  position: absolute;
  bottom: calc(100% + 8px);
  padding: 6px 10px;
  border-radius: 9px;
  font-size: 12px;
  transform: translateX(-50%);
  box-shadow: var(--shadow);
  pointer-events: none;
}
.transport {
  width: 156px;
  padding: 0 4px;
}
.transport button {
  height: 46px;
  width: 48px;
  border-radius: 16px;
}
.transport button:hover {
  background: #8883;
}
.transport button:active {
  transform: scale(0.82);
}
.mode {
  color: var(--muted);
}
.mode.active {
  color: var(--accent);
}
.mode.active:after {
  content: '';
  border-radius: 50%;
  width: 4px;
  height: 4px;
  background: currentColor;
  position: absolute;
  bottom: 10px;
}
.volume {
  isolation: isolate;
  flex-direction: column;
  justify-content: flex-end;
  overflow: hidden;
  transition: height 0.3s cubic-bezier(0.2, 0.7, 0.15, 1);
}
.volume:before {
  clip-path: inset(calc(100% - var(--level)) 0 0 0);
}
.volume:hover,
.volume:has(input:focus-visible) {
  height: 160px;
}
.volume button {
  width: 100%;
  height: 64px;
  flex: none;
}
.volume small {
  position: absolute;
  top: 14px;
  opacity: 0;
  pointer-events: none;
}
.volume input {
  position: absolute;
  opacity: 0;
  inset: 0 0 64px;
  margin: 0;
  writing-mode: vertical-lr;
  direction: rtl;
  cursor: ns-resize;
  width: 100%;
  height: calc(100% - 62px);
  pointer-events: none;
}
.volume:is(:hover, :has(input:focus-visible)) input {
  pointer-events: auto;
}
.volume:is(:hover, :has(input:focus-visible)) small {
  opacity: 1;
}
.dock.flow,
.dock.full {
  left: 0;
  background: none;
}
.full {
  padding: 0 40px 32px;
  --floating: #0003;
  --raised: #0005;
  --shadow: none;
}
.full footer {
  width: 100%;
  gap: 8px;
}
.full .segment {
  height: 72px;
  width: 58px;
}
.full .progress {
  flex: 1;
}
.full .progress:before,
.full .volume:before {
  background: white;
}
.full .progress small,
.full .volume .svg-icon,
.full .lyric,
.full .volume small {
  color: white;
  mix-blend-mode: difference;
}
.full .transport {
  width: 172px;
  background: white;
  color: #101014;
}
.full .volume:is(:hover, :has(input:focus-visible)) {
  height: 170px;
}
.full .mode {
  color: #fffb;
}
.full .mode.active {
  color: white;
}
@media (max-width: 1020px) {
  .now {
    width: 202px;
  }
  .meta b {
    font-size: 13px;
  }
  .now-title {
    gap: 8px;
  }
  .segment:not(.progress, .now, .transport) {
    width: 43px;
  }
  .transport {
    width: 130px;
  }
  .progress {
    width: min(19vw, 220px);
    padding: 0 10px;
  }
}
@media (max-width: 840px) {
  .dock {
    padding-inline: 8px;
  }
  .segment {
    height: 56px;
    border-radius: 18px;
  }
  .volume button {
    height: 56px;
  }
  .now {
    width: 160px;
  }
  .now .art {
    width: 40px;
  }
  .now-title > .svg-icon {
    display: none;
  }
  .meta b {
    font-size: 13px;
  }
  .mode {
    display: none;
  }
  .full .volume {
    display: flex;
  }
}
@media (max-width: 700px) {
  .dock {
    bottom: var(--bottom);
    height: 90px;
    padding: 0 10px 8px;
  }
  .dock.flow,
  .dock.full {
    bottom: 0;
  }
  .now {
    flex: 1;
    min-width: 0;
  }
  .now-title {
    gap: 8px;
  }
  .segment {
    height: 58px;
  }
  .volume,
  .transport button:first-child {
    display: none;
  }
  .transport,
  .full .transport {
    width: 82px;
  }
  .transport button {
    width: 40px;
  }
  .progress {
    position: absolute;
    top: -8px;
    height: 4px;
    width: 98%;
    left: 1%;
    background: var(--raised);
    --fill: var(--accent);
    padding: 0;
    display: block;
  }
  .progress input {
    top: -7px;
    height: 18px;
  }
  .progress small,
  .lyric {
    display: none;
  }
  footer {
    width: 100%;
    gap: 4px;
    position: relative;
  }
  .full {
    padding: 0 13px 15px;
  }
  .full .segment {
    height: 54px;
  }
  .full .progress {
    position: relative;
    top: 0;
    left: 0;
    display: flex;
    padding: 0 10px;
    min-width: 0;
  }
  .full .progress small {
    display: block;
    font-size: 11px;
  }
  .full .volume {
    display: none;
  }
  .full .transport button:first-child {
    display: flex;
  }
  .full .transport {
    width: 120px;
  }
  .full .heart {
    width: 38px !important;
  }
  .full footer {
    gap: 4px;
  }
}
</style>
