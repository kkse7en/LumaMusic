<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  searches,
  catalog,
  source,
  shelves,
  myLists,
  available,
} from '../state';
import { artists, albums } from '../catalog';
const route = useRoute(),
  router = useRouter();
const input = ref();
const value = ref(route.query.q || '');
const tab = ref('all');
const labels = {
  all: '全部',
  songs: '歌曲',
  albums: '专辑',
  playlists: '歌单',
  artists: '艺人',
};
const query = computed(() => value.value.trim().toLowerCase());
const includes = (s) => s.toLowerCase().includes(query.value);
const results = computed(() => ({
  songs: catalog.value
    .filter((t) => includes(t.name + ' ' + t.artist + ' ' + t.album))
    .map((t) => t.id),
  albums: albums.filter(
    (a) =>
      (!source.value || source.value === a.source) &&
      includes(a.name + ' ' + a.artist),
  ),
  artists: artists.filter(
    (a) => (!source.value || source.value === a.source) && includes(a.name),
  ),
  playlists: [...shelves.value, ...myLists.value].filter((l) =>
    includes(l.name + ' ' + l.desc),
  ),
}));
function search(q) {
  const key = q.trim();
  if (!key) return;
  value.value = key;
  searches.value = [key, ...searches.value.filter((v) => v !== key)].slice(
    0,
    10,
  );
  if (route.query.q !== key)
    router.replace({ path: '/search', query: { q: key } });
}
watch(value, () => (tab.value = 'all'));
onMounted(() => input.value.focus());
</script>
<template>
  <div>
    <form class="search-field" @submit.prevent="search(value)">
      <svg-icon icon-class="search" :size="30" />
      <input
        class="search-input"
        ref="input"
        v-model="value"
        type="text"
        aria-label="搜索"
        maxlength="80"
        placeholder="搜索歌曲、专辑、歌单或艺人"
        @blur="search(value)"
      />
      <button
        type="button"
        v-if="value"
        title="清除"
        @mousedown.prevent
        @click="
          value = '';
          input.focus();
          $router.replace('/search');
        "
      >
        <svg-icon icon-class="close" />
      </button>
    </form>
    <template v-if="!query">
      <section v-if="searches.length">
        <div class="heading">
          <h2>最近搜索</h2>
          <button class="round" title="清空搜索历史" @click="searches = []">
            <svg-icon icon-class="trash" :size="18" />
          </button>
        </div>
        <div class="tags">
          <button v-for="q in searches" @click="search(q)">{{ q }}</button>
        </div>
      </section>
      <section>
        <div class="heading"><h2>热门搜索</h2></div>
        <div class="tags">
          <button
            v-for="item in catalog.filter((t) => t.source !== 4).slice(0, 8)"
            @click="search(item.name)"
          >
            <svg-icon icon-class="trending" :size="16" />
            {{ item.name }}
          </button>
        </div>
      </section>
      <CoverRow title="你可能喜欢" :items="shelves" shelf />
    </template>
    <template v-else>
      <div class="tabs">
        <button
          v-for="(label, key) in labels"
          :key="key"
          :class="{ selected: tab === key }"
          @click="tab = key"
        >
          {{ label }} {{ key === 'all' ? '' : results[key].length }}
        </button>
      </div>
      <section v-if="['all', 'songs'].includes(tab) && results.songs.length">
        <div class="heading">
          <h2>歌曲</h2>
          <button
            class="option"
            v-if="results.songs.length > 6 && tab === 'all'"
            @click="tab = 'songs'"
          >
            查看全部
          </button>
        </div>
        <TrackList
          :ids="tab === 'all' ? results.songs.slice(0, 6) : results.songs"
          :compact="tab === 'all'"
          :class="{ 'song-grid': tab === 'all' }"
          label="搜索结果"
        />
      </section>
      <template v-for="key in ['artists', 'albums', 'playlists']">
        <CoverRow
          v-if="(tab === 'all' || tab === key) && results[key].length"
          :title="labels[key]"
          :items="results[key]"
          subtitle
        />
      </template>
      <p
        class="empty"
        v-if="
          tab === 'all'
            ? !Object.values(results).some((v) => v.length)
            : !results[tab].length
        "
      >
        当前音源没有匹配的结果
      </p>
    </template>
  </div>
</template>
<style scoped>
.search-field {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 0 20px;
  border-bottom: 1px solid var(--line);
  color: var(--muted);
}
.search-input {
  font-size: clamp(18px, 2.5vw, 36px);
  font-weight: 700;
  color: var(--ink);
  flex: 1;
}
.tabs {
  margin-top: 24px;
}
.tags {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.tags button {
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
}
</style>
