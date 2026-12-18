<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { artists, albums, charts } from '../catalog';
import { shelves, filterList, source, playList } from '../state';
const route = useRoute();
const tabs = {
  playlists: '歌单',
  charts: '排行榜',
  albums: '专辑',
  artists: '艺人',
};
const tab = computed(() => route.query.tab || 'playlists');
const category = ref('全部');
const tags = computed(() => [
  '全部',
  ...new Set(shelves.value.map((l) => l.tag)),
]);
const filtered = computed(() =>
  shelves.value.filter(
    (l) => category.value === '全部' || l.tag === category.value,
  ),
);
const results = computed(() =>
  (tab.value === 'albums' ? albums : artists).filter(
    (i) => !source.value || source.value === i.source,
  ),
);
watch(source, () => (category.value = '全部'));
</script>
<template>
  <div class="explore">
    <h1>发现</h1>
    <div class="tabs">
      <button
        v-for="(label, key) in tabs"
        :class="{ selected: key === tab }"
        @click="$router.replace({ query: { tab: key } })"
      >
        {{ label }}
      </button>
    </div>
    <template v-if="tab === 'playlists'">
      <div class="tags">
        <button
          v-for="t in tags"
          :class="{ active: t === category }"
          @click="category = t"
        >
          {{ t }}
        </button>
      </div>
      <CoverRow :items="filtered" :key="category" subtitle />
    </template>
    <div v-else-if="tab === 'charts'" class="chart-grid">
      <article v-for="item in charts.map(filterList)">
        <div class="heading">
          <router-link :to="'/playlist/' + item.id">
            <h2>{{ item.name }}</h2>
          </router-link>
          <button
            class="round"
            @click="playList(item)"
            :title="'播放' + item.name"
          >
            <svg-icon icon-class="play" :size="18" />
          </button>
        </div>
        <TrackList :ids="item.ids.slice(0, 5)" :label="item.name" />
      </article>
    </div>
    <CoverRow v-else :items="results" :key="tab" subtitle />
  </div>
</template>
<style scoped>
.tabs {
  margin-top: 28px;
}
.tags {
  display: flex;
  gap: 24px;
  overflow: auto;
  margin: 28px 0;
}
.tags button {
  background: none;
  padding: 0;
  border-radius: 0;
  font-size: 15px;
  border-bottom: 2px solid transparent;
}
.tags button.active {
  border-color: currentColor;
  color: var(--ink);
}
.chart-grid {
  margin-top: 32px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 460px), 1fr));
  gap: 18px;
}
article {
  padding: 22px;
  background: var(--surface);
  border-radius: 22px;
}
article :deep(.album) {
  display: none;
}
section {
  animation: appear 0.22s;
}
.tags + section {
  margin-top: 0;
}
</style>
