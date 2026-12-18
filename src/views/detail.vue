<script setup>
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import {
  source,
  p,
  lookup,
  playList,
  hasSaved,
  saveItem,
  collectionMenu,
  filterList,
} from '../state';
import { artists, colors } from '../catalog';
const route = useRoute();
const id = route.params.id;
const isAlbum = route.name === 'album';
const item = computed(() => {
  const l = lookup(isAlbum ? 'album' : 'playlist', id);
  return l &&
    !isAlbum &&
    !l.mine &&
    l.id !== 'liked' &&
    l.ids.some((id) => p.get(id)?.source === source.value)
    ? filterList(l)
    : l;
});
const query = ref(''),
  order = ref(0);
const ids = computed(() => {
  const ids = item.value.ids.filter((id) => {
    const t = p.get(id);
    return (
      t &&
      [t.name, t.artist, t.album]
        .join(' ')
        .toLowerCase()
        .includes(query.value.toLowerCase().trim())
    );
  });
  if (order.value)
    ids.sort((a, b) =>
      p.get(a)[order.value].localeCompare(p.get(b)[order.value], 'zh-CN'),
    );
  return ids;
});
const minutes = computed(() =>
  Math.round(
    item.value.ids.reduce(
      (total, id) => total + (p.get(id)?.duration || 0),
      0,
    ) / 60,
  ),
);
</script>
<template>
  <div
    v-if="item"
    class="detail"
    :class="{ album: isAlbum }"
    :style="{ '--color': colors[item.art] || '#51416a' }"
  >
    <div class="playlist-info" @contextmenu="collectionMenu($event, item)">
      <button class="artwork" title="播放" @click="playList(item)">
        <Art :art="item.art" />
      </button>
      <small>{{ isAlbum ? '专辑 · ' + item.year : item.tag || '歌单' }}</small>
      <h1>{{ item.name }}</h1>
      <router-link v-if="isAlbum" :to="'/artist/' + item.artistId" class="by">
        <Art :art="artists[item.artistId - 1].art" />
        {{ item.artist }}
      </router-link>
      <p v-else>{{ item.desc }}</p>
      <div class="actions">
        <button
          class="pill large"
          :disabled="!item.ids.length"
          @click="playList(item)"
        >
          <svg-icon
            :icon-class="
              p.context === item.name && p.playing ? 'pause' : 'play'
            "
            :size="20"
          />
          {{ p.context === item.name && p.playing ? '暂停' : '播放' }}
        </button>
        <button
          class="round big"
          title="随机播放"
          :disabled="!item.ids.length"
          @click="playList(item, true)"
        >
          <svg-icon icon-class="shuffle" />
        </button>
        <button
          v-if="!item.mine && item.id !== 'liked'"
          class="round big"
          :title="hasSaved(item) ? '取消收藏' : '收藏'"
          @click="saveItem(item)"
        >
          <svg-icon :icon-class="hasSaved(item) ? 'heart-filled' : 'heart'" />
        </button>
        <button
          class="round big"
          title="更多"
          @click="collectionMenu($event, item)"
        >
          <svg-icon icon-class="more" />
        </button>
      </div>
    </div>
    <div class="songs">
      <div v-if="isAlbum" class="heading">
        <h2>曲目</h2>
        <span>{{ ids.length }} 首 · {{ minutes }} 分钟</span>
      </div>
      <div class="heading" v-else>
        <div class="filter">
          <svg-icon icon-class="search" :size="18" />
          <input
            v-model="query"
            placeholder="在歌单内搜索"
            aria-label="在歌单内搜索"
          />
        </div>
        <div class="sort">
          <button
            v-for="opt in [
              [0, '默认'],
              ['name', '标题 A–Z'],
              ['album', '专辑 A–Z'],
            ]"
            @click="order = opt[0]"
            :class="{ active: opt[0] === order }"
          >
            {{ opt[1] }}
          </button>
        </div>
      </div>
      <TrackList
        :ids="ids"
        :label="item.name"
        :album="isAlbum"
        :customId="item.mine ? item.id : undefined"
      >
        <div class="empty">
          {{ query ? '没有匹配的歌曲' : '歌单里还没有歌曲' }}
          <button v-if="!query" class="pill" @click="$router.push('/search')">
            搜索歌曲
          </button>
        </div>
      </TrackList>
      <section v-if="isAlbum">
        <div class="heading"><h2>相似歌曲</h2></div>
        <TrackList
          :ids="
            p.library
              .filter((t) => t.source === item.source && t.albumId !== item.id)
              .map((t) => t.id)
          "
          label="相似歌曲"
        />
      </section>
    </div>
  </div>
  <div v-else class="empty">
    内容已移除
    <router-link to="/library">返回音乐库</router-link>
  </div>
</template>
<style scoped>
.detail {
  display: grid;
  grid-template-columns: clamp(280px, 24vw, 366px) minmax(0, 1fr);
  gap: 32px;
  align-items: start;
  padding-top: 12px;
}
.detail.album {
  grid-template-columns: clamp(280px, 28vw, 440px) minmax(0, 1fr);
  gap: 5vw;
}
.album:before {
  content: '';
  height: 55vh;
  position: absolute;
  inset: -72px 0 auto;
  z-index: -1;
  background: linear-gradient(
    color-mix(in srgb, var(--color) 55%, var(--bg)),
    transparent
  );
}
.playlist-info {
  background: var(--color);
  border-radius: 26px;
  color: #fff;
  padding: 20px;
  position: sticky;
  top: 24px;
  min-width: 0;
}
.album .playlist-info {
  background: none;
  padding: 0;
  color: var(--ink);
}
.artwork {
  width: 100%;
  border-radius: 16px;
  box-shadow: 0 12px 27px #0003;
  display: block;
  margin-bottom: 22px;
}
.artwork .art {
  width: 100%;
}
.playlist-info small {
  opacity: 0.75;
}
h1 {
  font-size: clamp(24px, 2.3vw, 36px);
  margin: 3px 0 10px;
}
.album h1 {
  font-size: clamp(36px, 3.5vw, 60px);
}
.by {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 700;
}
.by .art {
  width: 31px;
  border-radius: 50%;
}
.playlist-info p {
  opacity: 0.84;
  line-height: 1.65;
}
.actions {
  margin-top: 29px;
}
.detail:not(.album) .pill {
  background: #fff;
  color: #111;
}
.detail:not(.album) .round {
  background: #ffffff1b;
}
.detail:not(.album) .round:hover {
  background: #ffffff36;
}
.album .heading {
  padding: 0 0 13px;
  border-bottom: 1px solid var(--line);
  margin-bottom: 6px;
}
.heading span {
  font-size: 13px;
  color: var(--muted);
}
.filter {
  width: min(240px, 46%);
}
@media (max-width: 1250px) {
  .actions .round {
    width: 38px;
    height: 38px;
  }
  .actions .pill {
    height: 40px;
    font-size: 14px;
    padding-inline: 16px;
  }
}
@media (max-width: 1080px) {
  .heading {
    flex-wrap: wrap;
  }
  .detail {
    gap: 20px;
  }
  .songs :deep(.album) {
    display: none;
  }
}
@media (max-width: 760px) {
  .detail,
  .detail.album {
    display: block;
  }
  .playlist-info {
    position: static;
    margin-bottom: 22px;
  }
  .artwork {
    max-width: 240px;
  }
  .filter {
    width: 100%;
  }
}
</style>
