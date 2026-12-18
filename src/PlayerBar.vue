<script setup>
import { inject } from 'vue';
import {
  Heart,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  VolumeX,
  ListMusic,
  Maximize2,
  ChevronDown,
  AudioLines,
} from '@lucide/vue';
import Art from './Art.vue';
import Rows from './Rows.vue';
import { clock } from './catalog';
const {
  queue,
  current: s,
  currentId,
  playing,
  elapsed,
  volume,
  muted,
  shuffle,
  repeat,
  seek,
  toggle,
  skip,
  liked,
  like,
} = inject('player');
const notify = inject('notify');
const panel = defineModel();
function switchPanel(name) {
  panel.value = panel.value === name ? '' : name;
}
</script>
<template>
  <Transition name="rise">
    <section v-if="panel === 'playing'" class="stage" :class="'tint' + s.art">
      <button title="收起" class="icon close" @click="panel = ''">
        <ChevronDown :size="25" />
      </button>
      <div class="focus" :key="s.id">
        <Art :art="s.art" />
        <h1>{{ s.name }}</h1>
        <p>{{ s.artist }}</p>
      </div>
      <div class="stage-list">
        <h2>
          播放队列
          <small>{{ queue.length }}</small>
        </h2>
        <Rows :ids="queue" drawer />
      </div>
    </section>
  </Transition>
  <Transition name="fade">
    <div class="veil" v-if="panel === 'queue'" @click="panel = ''" />
  </Transition>
  <Transition name="slide">
    <aside v-if="panel === 'queue'" class="queue">
      <div class="heading">
        <h2>
          播放队列
          <small>{{ queue.length }}</small>
        </h2>
        <button class="sub" @click="queue = [currentId]">清空其他</button>
      </div>
      <Rows :ids="queue" drawer />
    </aside>
  </Transition>
  <footer @click.stop>
    <div class="now">
      <button
        @click="switchPanel('playing')"
        title="正在播放"
        class="song-main"
      >
        <span class="thumb">
          <Art :art="s.art" />
          <span class="shade"><Maximize2 :size="18" /></span>
        </span>
        <span class="info">
          <b>{{ s.name }}</b>
          <small>{{ s.artist }}</small>
        </span>
      </button>
      <button
        class="icon"
        :class="{ liked: liked.includes(s.id) }"
        :title="liked.includes(s.id) ? '取消喜欢' : '喜欢'"
        @click="like(s.id)"
      >
        <Heart
          :size="20"
          :fill="liked.includes(s.id) ? 'currentColor' : 'none'"
        />
      </button>
    </div>
    <div class="transport">
      <div class="controls">
        <button
          :class="['icon', { active: shuffle }]"
          title="随机播放"
          @click="
            shuffle = !shuffle;
            notify(shuffle ? '随机播放' : '顺序播放');
          "
        >
          <Shuffle :size="18" />
        </button>
        <button class="icon" title="上一首" @click="skip(-1)">
          <SkipBack fill="currentColor" :size="21" />
        </button>
        <button
          class="primary circle"
          :title="playing ? '暂停' : '播放'"
          @click="toggle"
        >
          <component
            :is="playing ? Pause : Play"
            fill="currentColor"
            :size="21"
          />
        </button>
        <button class="icon" title="下一首" @click="skip()">
          <SkipForward fill="currentColor" :size="21" />
        </button>
        <button
          class="icon"
          :class="{ active: repeat }"
          title="循环模式"
          @click="
            repeat = (repeat + 1) % 3;
            notify(['关闭循环', '列表循环', '单曲循环'][repeat]);
          "
        >
          <component :is="repeat === 2 ? Repeat1 : Repeat" :size="19" />
        </button>
      </div>
      <div class="progress">
        <small>{{ clock(elapsed) }}</small>
        <input
          type="range"
          aria-label="播放进度"
          min="0"
          :max="s.duration || 1"
          step=".05"
          :value="elapsed"
          :style="{ '--fill': (100 * elapsed) / (s.duration || 1) + '%' }"
          @input="seek($event.target.value)"
        />
        <small>{{ clock(s.duration) }}</small>
      </div>
    </div>
    <div class="tools">
      <button
        class="icon expand"
        title="播放详情"
        :class="{ active: panel === 'playing' }"
        @click="switchPanel('playing')"
      >
        <AudioLines :size="20" />
      </button>
      <button
        class="icon"
        :title="muted ? '取消静音' : '静音'"
        @click="muted = !muted"
      >
        <component :is="muted || !volume ? VolumeX : Volume2" :size="21" />
      </button>
      <input
        type="range"
        min="0"
        max="1"
        step=".01"
        aria-label="音量"
        v-model.number="volume"
        :style="{ '--fill': (muted ? 0 : volume * 100) + '%' }"
        @input="muted = false"
      />
      <button
        class="icon"
        title="播放队列"
        :class="{ active: panel === 'queue' }"
        @click="switchPanel('queue')"
      >
        <ListMusic :size="22" />
      </button>
    </div>
  </footer>
</template>
