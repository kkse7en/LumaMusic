<script setup>
import { computed, ref, watch } from 'vue';
import { albums, artists, charts } from '../catalog';
import {
  available,
  daily,
  filterList,
  modes,
  p,
  playList,
  shelves,
  source,
  station,
  today,
  user,
  collectionMenu,
  trackMenu,
} from '../state';
const date = computed(() =>
  today.value.toLocaleDateString('zh-CN', {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }),
);
const greeting = computed(() => {
  const hour = today.value.getHours();
  return hour < 5
    ? '夜深了'
    : hour < 11
      ? '早上好'
      : hour < 13
        ? '中午好'
        : hour < 18
          ? '下午好'
          : '晚上好';
});
const recommendations = computed(() => ({
  name: '每日推荐',
  ids: daily.value,
}));
const radioTitle = '私人漫游';
const tuned = computed(
  () => p.context === radioTitle && station.value.includes(p.currentId),
);
const remembered = ref(station.value[0]);
watch(source, () => (remembered.value = station.value[0]));
const radioTrack = computed(() =>
  tuned.value ? p.current : p.get(remembered.value),
);
watch(radioTrack, (t) => {
  if (t) remembered.value = t.id;
});
function radio(next = false) {
  if (tuned.value) return next ? p.skip() : p.toggle();
  const ids = station.value,
    start = (ids.indexOf(radioTrack.value.id) + Number(next)) % ids.length;
  const order = [...ids.slice(start), ...ids.slice(0, start)];
  p.play(order[0], order, radioTitle);
}
const showing = (items) =>
  items.filter((x) => !source.value || source.value === x.source);
</script>
<template>
  <div class="home">
    <div class="date">{{ date }}</div>
    <h1>{{ greeting }}，{{ user }}</h1>
    <div class="heroes">
      <article
        class="daily-recommend-card"
        @click="$router.push('/daily/songs')"
      >
        <div class="stack" aria-hidden="true">
          <Art
            v-for="id in daily.slice(0, 3).reverse()"
            :key="id"
            :art="p.get(id).art"
          />
        </div>
        <div class="hero-content">
          <span class="hint">每天 6:00 更新</span>
          <router-link to="/daily/songs" class="hero-title" @click.stop>
            每日推荐
          </router-link>
          <span class="subtitle">从「{{ p.get(daily[0])?.name }}」听起</span>
          <div class="actions">
            <button class="pill" @click.stop="playList(recommendations)">
              <svg-icon
                :icon-class="
                  p.context === '每日推荐' && p.playing ? 'pause' : 'play'
                "
                :size="19"
              />
              {{ p.context === '每日推荐' && p.playing ? '暂停' : '播放' }}
            </button>
          </div>
        </div>
      </article>
      <article
        v-if="radioTrack"
        class="fm"
        @contextmenu="trackMenu($event, radioTrack)"
      >
        <transition name="fade">
          <Art :art="radioTrack.art" :key="radioTrack.id" />
        </transition>
        <div class="hero-content">
          <span class="hint">
            <span class="bars" :class="{ rest: !tuned || !p.playing }">
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
            {{ radioTitle }}
          </span>
          <router-link
            class="hero-title wide"
            :to="'/album/' + radioTrack.albumId"
          >
            {{ radioTrack.name }}
          </router-link>
          <router-link class="subtitle" :to="'/artist/' + radioTrack.artistId">
            {{ radioTrack.artist }}
          </router-link>
          <div class="actions">
            <button class="pill" title="私人漫游" @click="radio()">
              <svg-icon
                :icon-class="tuned && p.playing ? 'pause' : 'play'"
                :size="19"
              />
              {{ tuned && p.playing ? '暂停' : '播放' }}
            </button>
            <button class="round" title="换一首" @click="radio(true)">
              <svg-icon icon-class="next" :size="19" />
            </button>
          </div>
        </div>
      </article>
    </div>
    <div class="modes">
      <article
        v-for="(item, i) in modes"
        :key="item.id"
        @click="$router.push('/playlist/' + item.id)"
        @contextmenu="collectionMenu($event, item)"
      >
        <Art :art="item.art" />
        <div class="info">
          <router-link :to="'/playlist/' + item.id" @click.stop>
            {{ item.name }}
          </router-link>
          <small>
            <svg-icon
              v-if="i"
              :icon-class="i === 1 ? 'broadcast' : 'clock'"
              :size="15"
            />
            {{ item.desc }}
          </small>
        </div>
        <button
          class="round"
          :title="'播放' + item.name"
          @click.stop="playList(item)"
        >
          <svg-icon
            :icon-class="
              p.context === item.name && p.playing ? 'pause' : 'play'
            "
            :size="18"
          />
        </button>
      </article>
    </div>
    <CoverRow title="推荐歌单" :items="shelves" link="/explore" shelf />
    <section>
      <div class="heading">
        <h2>推荐单曲</h2>
        <button
          class="round"
          title="播放全部"
          @click="playList({ name: '推荐单曲', ids: available })"
        >
          <svg-icon icon-class="play" :size="18" />
        </button>
      </div>
      <TrackList
        :ids="available.slice(0, 9)"
        label="推荐单曲"
        compact
        class="song-grid"
      />
    </section>
    <CoverRow
      title="新专速递"
      link="/explore?tab=albums"
      :items="showing(albums).sort((a, b) => b.year - a.year)"
      shelf
      subtitle
    />
    <CoverRow
      title="推荐艺人"
      link="/explore?tab=artists"
      :items="showing(artists)"
      shelf
    />
    <CoverRow
      title="排行榜"
      link="/explore?tab=charts"
      :items="charts.map(filterList)"
    />
  </div>
</template>
<style scoped>
.date {
  font-size: 14px;
  color: var(--faint);
  margin-bottom: 5px;
}
.heroes,
.modes {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: 31px;
}
.heroes article {
  height: 200px;
  border-radius: 20px;
  background: var(--surface);
  position: relative;
  overflow: hidden;
  isolation: isolate;
}
.hero-content {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 24px;
}
.hint {
  font-size: 12px;
  color: var(--faint);
  height: 18px;
  display: flex;
  gap: 8px;
  align-items: center;
}
.hero-title {
  font-size: 30px;
  line-height: 1.2;
  font-weight: 800;
  margin-top: 4px;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.subtitle {
  margin-top: 8px;
  color: var(--muted);
  font-size: 14px;
}
.hero-content .actions {
  margin-top: auto;
}
.daily-recommend-card {
  cursor: pointer;
  transition: background 0.18s;
  container-type: inline-size;
}
.daily-recommend-card:hover {
  background: var(--raised);
}
.stack {
  width: 288px;
  height: 128px;
  position: absolute;
  top: calc(50% - 68px);
  right: 0;
  transform-origin: 90% 50%;
  z-index: -1;
}
.stack .art {
  position: absolute;
  width: 128px;
  border-radius: 5px;
  box-shadow: 0 6px 18px -4px #0009;
  transition: transform 0.45s cubic-bezier(0.22, 0.68, 0.22, 1);
}
.stack .art:first-child {
  transform: translate(0, 4px) rotate(-9deg);
}
.stack .art:nth-child(2) {
  transform: translate(64px, -6px) rotate(6deg);
}
.stack .art:last-child {
  transform: translate(120px, 2px) rotate(-3deg);
}
.daily-recommend-card:hover .stack .art:first-child {
  transform: translate(-10px, 0) rotate(-13deg);
}
.daily-recommend-card:hover .stack .art:nth-child(2) {
  transform: translate(64px, -13px) rotate(3deg);
}
.daily-recommend-card:hover .stack .art:last-child {
  transform: translate(127px, 6px) rotate(4deg);
}
@container (max-width:510px) {
  .stack {
    scale: 0.78;
  }
}
@container (max-width:416px) {
  .stack {
    scale: 0.57;
  }
  .hero-content {
    padding: 18px;
  }
  .hero-title {
    font-size: 23px;
  }
  .subtitle {
    font-size: 12px;
  }
}
@container (max-width:320px) {
  .stack {
    scale: 0.45;
    right: -10px;
  }
}
.fm .art {
  position: absolute;
  top: 50%;
  right: 0;
  transform: translateY(-50%);
  width: 87%;
  z-index: -2;
}
.fm:after {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      to right,
      var(--surface) 0% 26%,
      color-mix(in srgb, var(--surface) 75%, transparent) 47%,
      transparent 90%
    ),
    linear-gradient(transparent 50%, #0004);
  z-index: -1;
}
.fm .hint {
  color: var(--accent);
  font-weight: 700;
}
.fm .round {
  width: 40px;
  height: 40px;
}
.modes {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 24px;
}
.modes article {
  background: var(--surface);
  padding: 8px 16px 8px 8px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  gap: 14px;
  cursor: pointer;
  transition: background 0.16s;
}
.modes article:hover {
  background: var(--raised);
}
.modes .art {
  width: 64px;
  border-radius: 10px;
}
.modes .round {
  margin-left: auto;
}
.modes .info {
  min-width: 0;
}
.info a {
  font-family: var(--semi);
  font-size: 15px;
  font-weight: 700;
}
.info small {
  margin-top: 4px;
  display: flex;
  gap: 4px;
  align-items: center;
  font-size: 12px;
  color: var(--faint);
  white-space: nowrap;
  overflow: hidden;
}
@media (max-width: 1080px) {
  .modes article {
    gap: 9px;
    padding-right: 10px;
  }
  .modes .art {
    width: 50px;
  }
  .hero-title {
    font-size: 25px;
  }
  .modes {
    gap: 12px;
  }
}
@media (max-width: 840px) {
  .modes .round {
    display: none;
  }
  .modes .info small {
    font-size: 11px;
  }
  .hero-content {
    padding: 18px;
  }
  .hero-title {
    font-size: 22px;
  }
  .modes .art {
    width: 40px;
  }
}
@media (max-height: 872px), (max-width: 920px) {
  .heroes {
    margin-top: 22px;
  }
  .heroes article {
    height: 174px;
  }
  .hero-content {
    padding: 18px 20px;
  }
  .modes {
    margin-top: 16px;
  }
  .modes .art {
    max-width: 52px;
  }
}
@media (min-width: 701px) and (max-height: 754px) {
  .heroes {
    margin-top: 18px;
  }
  .heroes article {
    height: 156px;
  }
  .hero-content {
    padding: 14px 18px;
  }
  .hero-title {
    font-size: 25px;
  }
  .subtitle {
    margin-top: 4px;
  }
  .modes {
    margin-top: 14px;
  }
  .modes .art {
    max-width: 48px;
  }
  .stack {
    height: 119px;
  }
}
@media (max-height: 754px) {
  @container (min-width:510px) {
    .stack {
      scale: 0.85;
    }
  }
}
@media (max-width: 700px) {
  .heroes {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  .heroes article {
    height: 156px;
  }
  .modes {
    display: flex;
    overflow-x: auto;
    margin-inline: -16px;
    padding-inline: 16px;
    scrollbar-width: none;
  }
  .modes article {
    min-width: 200px;
  }
  .modes .round {
    display: flex;
  }
  .hero-title {
    font-size: 23px;
  }
  .hero-content {
    padding: 16px;
  }
  .subtitle {
    margin-top: 4px;
  }
}
</style>
