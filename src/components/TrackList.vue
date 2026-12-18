<script setup>
import { computed } from 'vue';
import { p } from '../state';
import TrackListItem from './TrackListItem.vue';
const props = defineProps({
  ids: Array,
  label: String,
  album: Boolean,
  compact: Boolean,
  queue: Boolean,
  customId: String,
});
const tracks = computed(() => props.ids.map(p.get).filter(Boolean));
function select(id) {
  if (id === p.currentId && (props.queue || p.context === props.label))
    p.toggle();
  else p.play(id, props.queue ? null : props.ids, props.label);
}
</script>
<template>
  <div class="track-list">
    <TrackListItem
      v-for="(song, i) in tracks"
      :key="song.id"
      :track="song"
      :track-no="i + 1"
      :album="album"
      :compact="compact"
      :queue="queue"
      :custom-id="customId"
      @select="select(song.id)"
    />
    <slot v-if="!tracks.length"><div class="empty">这里还没有歌曲</div></slot>
  </div>
</template>
