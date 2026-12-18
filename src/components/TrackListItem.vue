<script setup>
import { computed } from 'vue';
import { p, trackMenu } from '../state';
import { clock } from '../catalog';
const props = defineProps({
  track: Object,
  trackNo: Number,
  album: Boolean,
  compact: Boolean,
  queue: Boolean,
  customId: String,
});
defineEmits(['select']);
const isLiked = computed(() => p.liked.includes(props.track.id));
const current = computed(() => p.currentId === props.track.id);
</script>
<template>
  <div
    class="track"
    :class="{ playing: current, compact, albumRow: album }"
    @click="$emit('select')"
    @contextmenu="trackMenu($event, track, customId)"
  >
    <button
      class="no"
      :title="current && p.playing ? '暂停' : '播放'"
      :aria-label="'播放 ' + track.name"
    >
      <span v-if="!current || !p.playing">{{ trackNo }}</span>
      <span v-else class="bars">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      <svg-icon
        :icon-class="current && p.playing ? 'pause' : 'play'"
        :size="16"
      />
    </button>
    <Art v-if="!album" :art="track.art" />
    <div class="title-and-artist">
      <div class="container">
        <div class="title">{{ track.name }}</div>
        <div v-if="!album" class="artist">
          <ArtistsInLine
            v-if="track.artistId"
            @click.stop
            :artists="[{ id: track.artistId, name: track.artist }]"
          />
          <span v-else>{{ track.artist }}</span>
        </div>
      </div>
    </div>
    <div v-if="!album && !compact" class="album">
      <router-link
        v-if="track.albumId"
        @click.stop
        :to="'/album/' + track.albumId"
      >
        {{ track.album }}
      </router-link>
      <span v-else>{{ track.album }}</span>
    </div>
    <button
      class="like"
      :class="{ liked: isLiked }"
      @click.stop="p.like(track.id)"
      :title="isLiked ? '取消喜欢' : '喜欢'"
    >
      <svg-icon :icon-class="isLiked ? 'heart-filled' : 'heart'" :size="18" />
    </button>
    <span v-if="!compact" class="time">{{ clock(track.duration) }}</span>
    <button
      v-if="queue && !current"
      title="移出队列"
      @click.stop="p.queue = p.queue.filter((id) => id !== track.id)"
    >
      <svg-icon icon-class="close" :size="17" />
    </button>
    <button
      v-else
      class="more"
      title="更多操作"
      @click.stop="trackMenu($event, track, customId)"
    >
      <svg-icon icon-class="more" :size="18" />
    </button>
  </div>
</template>
<style lang="scss" scoped>
button {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 8px;
  background: transparent;
  border-radius: 25%;
  transition: transform 0.2s;
  .svg-icon {
    height: 16px;
    width: 16px;
    color: inherit;
  }
  &:hover {
    transform: scale(1.12);
  }
  &:active {
    transform: scale(0.96);
  }
}

.track {
  display: flex;
  align-items: center;
  padding: 8px;
  border-radius: 12px;
  user-select: none;

  .no {
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 8px;
    margin: 0 20px 0 10px;
    width: 12px;
    color: var(--color-text);
    cursor: default;
    span {
      opacity: 0.58;
    }
  }

  .title-and-artist {
    flex: 1;
    display: flex;
    .container {
      display: flex;
      flex-direction: column;
    }
    .title {
      font-size: 15px;
      font-weight: 600;
      color: var(--color-text);
      cursor: default;
      padding-right: 16px;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 1;
      overflow: hidden;
      word-break: break-all;
      .featured {
        margin-right: 2px;
        font-weight: 500;
        font-size: 14px;
        opacity: 0.72;
      }
      .sub-title {
        color: #7a7a7a;
        opacity: 0.7;
        margin-left: 4px;
      }
    }
    .artist {
      margin-top: 2px;
      font-size: 13px;
      opacity: 0.68;
      color: var(--color-text);
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 1;
      overflow: hidden;
      a {
        span {
          margin-right: 3px;
          opacity: 0.8;
        }
        &:hover {
          text-decoration: underline;
          cursor: pointer;
        }
      }
    }
  }
  .album {
    flex: 1;
    display: flex;
    font-size: 14px;
    opacity: 0.88;
    color: var(--color-text);
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
  }
}
.track {
  height: 60px;
  cursor: pointer;
  transition: background 0.15s;
  min-width: 0;
}
.track .no {
  width: 22px;
  margin: 0 12px 0 0;
  flex-shrink: 0;
  font-size: 13px;
  color: var(--muted);
}
.track .no .svg-icon,
.track:hover .no > span:not(.svg-icon),
.track:focus-within .no > span:not(.svg-icon) {
  display: none;
}
.track:hover .no .svg-icon,
.track:focus-within .no .svg-icon {
  display: inline-flex;
}
.track .art {
  width: 40px;
  border-radius: 8px;
  margin-right: 13px;
}
.track .container,
.track .title-and-artist,
.album {
  min-width: 0;
}
.track .title-and-artist {
  flex: 1.3;
}
.track .album {
  font-size: 13px;
  color: var(--muted);
}
.track .title-and-artist .artist,
.track .title-and-artist .title,
.track .album {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.4;
}
.track .artist {
  font-size: 12px;
}
.track .time {
  color: var(--muted);
  width: 50px;
  text-align: center;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.track.playing {
  background: var(--raised);
}
.track:hover {
  background: var(--hover);
}
.track button {
  flex: none;
}
.track.albumRow {
  height: 48px;
}
.track .like,
.track .more {
  opacity: 0;
}
.track:hover button,
.track:focus-within button,
.track .liked {
  opacity: 1;
}
.track .liked {
  color: #ff5c7a;
}
.track.compact .no {
  display: none;
}
@media (max-width: 760px), (hover: none) {
  .track .more {
    opacity: 1;
  }
  .track .album,
  .track .no {
    display: none;
  }
  .track .time {
    width: 34px;
  }
}
@media (max-width: 530px) {
  .track .time {
    display: none;
  }
}
</style>
