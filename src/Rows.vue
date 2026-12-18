<script setup>
import { inject, computed } from 'vue';
import { Ellipsis, Heart, Pause, Play, X } from '@lucide/vue';
import { clock, sources } from './catalog';
import Art from './Art.vue';
const props = defineProps({
  ids: Array,
  compact: Boolean,
  rank: Boolean,
  drawer: Boolean,
});
const { get, queue, currentId, playing, play, toggle, liked, like } =
  inject('player');
const menu = inject('songMenu');
const songs = computed(() => props.ids.map(get).filter(Boolean));
function select(id) {
  if (id === currentId.value) toggle();
  else play(id, props.drawer ? null : songs.value.map((t) => t.id));
}
</script>
<template>
  <div class="rows" :class="{ compact, drawer }">
    <article
      v-for="(song, i) in songs"
      :key="song.id"
      class="song"
      :class="{ selected: currentId === song.id }"
      @contextmenu.prevent="menu($event, song.id)"
    >
      <button class="song-main" @click="select(song.id)">
        <b v-if="rank" class="rank">{{ String(i + 1).padStart(2, '0') }}</b>
        <span class="thumb">
          <Art :art="song.art" />
          <span class="shade">
            <component
              :is="currentId === song.id && playing ? Pause : Play"
              fill="currentColor"
              :size="17"
            />
          </span>
        </span>
        <span class="info">
          <b>{{ song.name }}</b>
          <small>{{ song.artist }}</small>
        </span>
        <span v-if="currentId === song.id && playing" class="bars">
          <i />
          <i />
          <i />
          <i />
        </span>
      </button>
      <small v-if="!compact && !drawer" class="source">
        {{ sources[song.source] }}
      </small>
      <button
        :class="['icon', { liked: liked.includes(song.id) }]"
        :title="liked.includes(song.id) ? '取消喜欢' : '喜欢'"
        @click="like(song.id)"
      >
        <Heart
          :size="18"
          :fill="liked.includes(song.id) ? 'currentColor' : 'none'"
        />
      </button>
      <small v-if="!drawer" class="time">
        {{ song.duration ? clock(song.duration) : '–:––' }}
      </small>
      <button
        v-if="drawer"
        class="icon"
        :disabled="song.id === currentId"
        title="移出队列"
        @click="queue.splice(i, 1)"
      >
        <X :size="16" />
      </button>
      <button
        v-else
        class="icon"
        title="更多操作"
        @click.stop="menu($event, song.id)"
      >
        <Ellipsis :size="19" />
      </button>
    </article>
  </div>
</template>
