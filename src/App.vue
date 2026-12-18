<script setup>
import { ref, computed, provide, nextTick, watch, onMounted } from 'vue';
import {
  House,
  Compass,
  ChartNoAxesColumn,
  Heart,
  Clock3,
  FolderOpen,
  Plus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Search,
  Layers,
  Moon,
  Sun,
  Settings,
  Check,
  Play,
  Pause,
  SkipForward,
  CalendarDays,
  Radio,
  RefreshCw,
  X,
  Music2,
  ListPlus,
  ListEnd,
  FolderPlus,
  Trash2,
  PenLine,
  Menu,
  UserRound,
} from '@lucide/vue';
import { saved, usePlayer } from './player';
import { sources, playlists, initialLists } from './catalog';
import Art from './Art.vue';
import Rows from './Rows.vue';
import Cards from './Cards.vue';
import PlayerBar from './PlayerBar.vue';

const message = ref('');
let timer;
function notify(text) {
  message.value = text;
  clearTimeout(timer);
  timer = setTimeout(() => (message.value = ''), 2100);
}
const player = usePlayer(notify);
const {
  library,
  get,
  currentId,
  playing,
  play,
  toggle,
  skip,
  context,
  liked,
  recent,
  enqueue,
  importFiles,
} = player;
provide('player', player);
provide('notify', notify);
const dark = saved('dark', false),
  username = saved('user', '听风者'),
  lists = saved('lists', initialLists);
const nav = [
  ['home', '首页', House],
  ['explore', '探索', Compass],
  ['charts', '排行榜', ChartNoAxesColumn],
  ['liked', '我喜欢的', Heart],
  ['recent', '最近播放', Clock3],
  ['local', '本地音乐', FolderOpen],
];
const panel = ref(''),
  pop = ref(''),
  modal = ref(''),
  mobile = ref(false);
const input = ref(null),
  query = ref(''),
  main = ref(null),
  fileInput = ref(null),
  editor = ref(null);
const history = ref([{ page: 'home', offset: 0 }]),
  cursor = ref(0);
const route = computed(() => history.value[cursor.value]),
  page = computed(() => route.value.page);
function dismiss() {
  pop.value = '';
  modal.value = '';
  panel.value = '';
  mobile.value = false;
}
function enter() {
  if (
    source.value === 4 &&
    ['home', 'explore', 'daily', 'charts', 'list'].includes(page.value)
  )
    source.value = 0;
  dismiss();
  query.value = page.value === 'search' ? route.value.key : '';
  document.activeElement?.blur();
  nextTick(() => {
    main.value.scrollTop = route.value.offset;
  });
}
function go(page, key) {
  history.value[cursor.value].offset = main.value.scrollTop;
  if (route.value.page !== page || route.value.key !== key) {
    history.value.splice(cursor.value + 1, Infinity, { page, key, offset: 0 });
    cursor.value++;
  } else route.value.offset = 0;
  enter();
}
function move(dir) {
  if (!history.value[cursor.value + dir]) return;
  route.value.offset = main.value.scrollTop;
  cursor.value += dir;
  enter();
}
provide('go', go);
function popup(name) {
  pop.value = pop.value === name ? '' : name;
}
const source = ref(0),
  batch = ref(0),
  mix = ref(0),
  genre = ref('全部');
const tags = ['全部', '流行', '华语', '欧美', '治愈', '轻松', '电子'];
const date = new Date();
const dateText =
  date.getMonth() +
  1 +
  '月' +
  date.getDate() +
  '日  星期' +
  '日一二三四五六'[date.getDay()];
const inSource = (id) =>
  get(id) && (!source.value || get(id).source === source.value);
const catalog = computed(() =>
  library.value.filter((t) => inSource(t.id)).map((t) => t.id),
);
const shelves = computed(() =>
  playlists
    .map((item) => ({ ...item, ids: item.ids.filter(inSource) }))
    .filter((item) => item.ids.length),
);
const rotate = (arr, n) =>
  arr.length
    ? arr.slice(n % arr.length).concat(arr.slice(0, n % arr.length))
    : [];
const featured = computed(() => rotate(shelves.value, batch.value * 3));
const daily = computed(() =>
  rotate(
    catalog.value.filter((id) => get(id).source !== 4),
    date.getDate(),
  ),
);
const picks = computed(() =>
  rotate([8, 6, 5, 7, 1, 4, 0, 3, 2].filter(inSource), mix.value * 2).slice(
    0,
    6,
  ),
);
const hot = computed(() => {
  const words = ['夏日', '陈屿', '漫游', 'Sunset', '花与风', '林以安'];
  return source.value === 4
    ? catalog.value.slice(0, 5).map((id) => get(id).name)
    : words.filter((q) => results(q).length || resultLists(q).length);
});
const explore = computed(() =>
  shelves.value.filter(
    (l) => genre.value === '全部' || l.desc.includes(genre.value),
  ),
);
function setSource(i) {
  source.value = i;
  genre.value = '全部';
  batch.value = 0;
  pop.value = '';
  context.value = '';
  if (i === 4) go('local');
  else if (
    page.value !== 'explore' &&
    page.value !== 'search' &&
    page.value !== 'charts'
  )
    go('home');
}
function navigate(id, key) {
  if (source.value === 4 && id !== 'local') source.value = 0;
  go(id, key);
}
function playDaily() {
  if (context.value === 'daily' && daily.value.includes(currentId.value))
    toggle();
  else play(daily.value[0], daily.value, 'daily');
}
function radio(next = false) {
  if (
    !next &&
    context.value === 'radio' &&
    catalog.value.includes(currentId.value)
  )
    return toggle();
  const shuffled = daily.value.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  if (shuffled[0] === currentId.value) shuffled.push(shuffled.shift());
  play(shuffled[0], shuffled, 'radio');
}
const selected = computed(() =>
  lists.value.find((l) => l.id === route.value.key),
);
const collection = computed(() => {
  switch (page.value) {
    case 'list':
      return (
        shelves.value.find((l) => l.art === route.value.key) || {
          name: playlists[route.value.key].name,
          ids: [],
        }
      );
    case 'custom':
      return selected.value || { name: '歌单已删除', ids: [] };
    case 'liked':
      return { name: '我喜欢的', ids: liked.value.filter(get) };
    case 'recent':
      return { name: '最近播放', ids: recent.value.filter(get) };
    case 'local':
      return {
        name: '本地音乐',
        ids: library.value.filter((t) => t.source === 4).map((t) => t.id),
      };
    case 'charts':
      return {
        name: '热歌榜',
        ids: [0, 7, 4, 8, 6, 2, 3, 1, 5].filter(inSource),
      };
    case 'daily':
      return { name: '每日推荐', ids: daily.value };
    default:
      return { name: '', ids: [] };
  }
});
const match = (s, q) => s.toLowerCase().includes(q.toLowerCase().trim());
const results = (q) =>
  catalog.value.filter((id) => match(get(id).name + ' ' + get(id).artist, q));
const resultLists = (q) =>
  shelves.value.filter((l) => match(l.name + ' ' + l.desc, q));
function search() {
  if (query.value.trim()) go('search', query.value.trim());
}
const actionId = ref(),
  position = ref({}),
  text = ref(''),
  editType = ref('');
function songMenu(e, id) {
  actionId.value = id;
  position.value = {
    left: Math.max(4, Math.min(e.clientX, innerWidth - 195)) + 'px',
    top: Math.max(5, Math.min(e.clientY, innerHeight - 204)) + 'px',
  };
  pop.value = 'song';
}
provide('songMenu', songMenu);
function edit(type) {
  pop.value = '';
  editType.value = type;
  text.value =
    type === 'rename'
      ? selected.value.name
      : type === 'profile'
        ? username.value
        : '';
  modal.value = 'editor';
  nextTick(() => editor.value?.focus());
}
function save() {
  const value = text.value.trim();
  if (!value) return;
  if (editType.value === 'profile') username.value = value;
  else if (editType.value === 'rename') selected.value.name = value;
  else {
    const adding = editType.value === 'add';
    const list = {
      id: 'l' + Date.now(),
      name: value,
      ids: adding ? [actionId.value] : [],
    };
    lists.value.unshift(list);
    if (adding) notify('已添加到「' + value + '」');
    else go('custom', list.id);
  }
  modal.value = '';
}
function addTo(l) {
  if (l.ids.includes(actionId.value)) notify('这首歌已在歌单中');
  else {
    l.ids.unshift(actionId.value);
    notify('已添加到「' + l.name + '」');
  }
  modal.value = '';
}
async function erase() {
  if (modal.value === 'remove') {
    const id = actionId.value;
    if (await player.removeFile(id)) {
      for (const list of lists.value)
        list.ids = list.ids.filter((item) => item !== id);
    }
    modal.value = '';
    return;
  }
  if (page.value === 'recent') recent.value = [];
  else {
    lists.value = lists.value.filter((l) => l.id !== route.value.key);
    go('home');
  }
  modal.value = '';
}
function focusSearch() {
  panel.value = '';
  input.value.focus();
  input.value.select();
  pop.value = 'search';
}
onMounted(() => {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal.value) modal.value = '';
      else if (pop.value) {
        pop.value = '';
        input.value.blur();
      } else dismiss();
      return;
    }
    if (modal.value) return;
    if (e.ctrlKey && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      focusSearch();
      return;
    }
    if (e.target.matches('input,textarea')) return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) toggle();
    }
    if (e.ctrlKey && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      skip(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  window.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.popup,.trigger')) pop.value = '';
  });
});
watch(
  dark,
  (value) =>
    (document.documentElement.style.colorScheme = value ? 'dark' : 'light'),
  { immediate: true },
);
</script>
<template>
  <div class="shell" :class="{ dark, mobile }">
    <div v-if="mobile" class="mobile-veil" @click="mobile = false" />
    <aside class="sidebar">
      <button class="brand" @click="navigate('home')">
        <img src="./logo.svg?inline" alt="" />
        Luma Music
      </button>
      <nav>
        <template v-for="([id, label, icon], i) in nav" :key="id">
          <div class="caption" v-if="i === 3">我的音乐</div>
          <button :class="{ active: page === id }" @click="navigate(id)">
            <component
              :is="icon"
              :size="20"
              :fill="
                page === id && ['home', 'liked'].includes(id)
                  ? 'currentColor'
                  : 'none'
              "
            />
            {{ label }}
          </button>
        </template>
        <div class="caption">
          创建的歌单
          <button class="icon" title="创建歌单" @click="edit('new')">
            <Plus :size="17" />
          </button>
        </div>
        <button
          v-for="l in lists"
          :key="l.id"
          class="mine"
          :class="{ active: page === 'custom' && route.key === l.id }"
          @click="navigate('custom', l.id)"
        >
          <Art :art="get(l.ids[0])?.art" />
          <span>{{ l.name }}</span>
        </button>
      </nav>
    </aside>
    <header>
      <button class="icon hamburger" title="菜单" @click="mobile = true">
        <Menu />
      </button>
      <button class="icon" title="后退" :disabled="!cursor" @click="move(-1)">
        <ChevronLeft :size="21" />
      </button>
      <button
        class="icon"
        title="前进"
        :disabled="cursor === history.length - 1"
        @click="move(1)"
      >
        <ChevronRight :size="21" />
      </button>
      <div class="search trigger">
        <Search :size="17" />
        <input
          type="text"
          ref="input"
          v-model="query"
          placeholder="搜索歌曲、歌手、歌单"
          aria-label="搜索"
          @focus="pop = 'search'"
          @click="pop = 'search'"
          @keydown.enter="search"
        />
        <button
          v-if="query"
          title="清除"
          @click="
            query = '';
            focusSearch();
          "
        >
          <X :size="15" />
        </button>
        <kbd v-else>Ctrl K</kbd>
        <div v-if="pop === 'search'" class="popup find">
          <template v-if="!query.trim()">
            <small>
              {{
                source === 4
                  ? hot.length
                    ? '本地歌曲'
                    : '还没有导入本地音乐'
                  : '热门搜索'
              }}
            </small>
            <div class="tags" v-if="hot.length">
              <button v-for="q in hot" @click="go('search', q)">{{ q }}</button>
            </div>
          </template>
          <template v-else>
            <button
              v-for="id in results(query).slice(0, 4)"
              @click="
                play(id, results(query));
                pop = '';
                input.blur();
              "
            >
              <Art :art="get(id).art" />
              {{ get(id).name }}
              <small>{{ get(id).artist }}</small>
            </button>
            <button
              v-for="l in resultLists(query).slice(0, 2)"
              @click="go('list', l.art)"
            >
              <Art :art="l.art" />
              {{ l.name }}
              <small>歌单</small>
            </button>
            <button class="blue" @click="search">
              <Search :size="15" />
              查看搜索结果
            </button>
          </template>
        </div>
      </div>
      <div class="right">
        <div class="trigger">
          <button class="src-btn" @click="popup('sources')">
            <Layers :size="17" />
            <span>{{ sources[source] }}</span>
            <ChevronDown :size="14" />
          </button>
          <div v-if="pop === 'sources'" class="popup">
            <small>切换音源 · 试听演示</small>
            <button
              v-for="(s, i) in sources"
              @click="setSource(i)"
              :class="{ blue: i === source }"
            >
              {{ s }}
              <Check v-if="i === source" :size="15" />
            </button>
          </div>
        </div>
        <i class="divider" />
        <button
          class="icon theme"
          :title="dark ? '浅色模式' : '深色模式'"
          @click="dark = !dark"
        >
          <component :is="dark ? Sun : Moon" :size="20" />
        </button>
        <button class="icon" title="设置" @click="modal = 'settings'">
          <Settings :size="20" />
        </button>
        <div class="trigger">
          <button
            title="个人资料"
            class="avatar"
            @click="popup('user')"
          ></button>
          <div v-if="pop === 'user'" class="popup">
            <small>{{ username }}</small>
            <button @click="edit('profile')">
              <UserRound :size="16" />
              编辑昵称
            </button>
            <button @click="navigate('liked')">
              <Heart :size="16" />
              我喜欢的
            </button>
          </div>
        </div>
      </div>
    </header>
    <main
      ref="main"
      :inert="!!panel || !!modal || mobile"
      @scroll="pop === 'song' && (pop = '')"
    >
      <div class="content" :key="page + route.key + source">
        <template v-if="page === 'home'">
          <h1>
            为你推荐
            <svg
              class="spark"
              width="28"
              height="28"
              viewBox="0 0 32 32"
              fill="currentColor"
            >
              <path d="M12 5Q13 16 23 17Q13 18 12 29Q11 18 1 17Q11 16 12 5" />
              <path d="M24 0Q25 7 31 8Q25 9 24 16Q23 9 17 8Q23 7 24 0" />
            </svg>
          </h1>
          <div class="heroes">
            <article
              class="hero daily"
              tabindex="0"
              @keydown.enter.self="go('daily')"
              @click="go('daily')"
            >
              <div>
                <h2>每日推荐</h2>
                <span class="subtitle">
                  <CalendarDays :size="16" />
                  {{ dateText }}
                </span>
              </div>
              <button class="white-pill" @click.stop="playDaily">
                <component
                  :is="playing && context === 'daily' ? Pause : Play"
                  :size="16"
                  fill="currentColor"
                />
                {{ playing && context === 'daily' ? '暂停播放' : '播放全部' }}
              </button>
            </article>
            <article
              class="hero radio"
              tabindex="0"
              @keydown.enter.self="radio()"
              @click="radio()"
            >
              <svg
                viewBox="0 0 500 200"
                class="waves"
                preserveAspectRatio="none"
              >
                <path
                  v-for="n in 12"
                  :d="
                    'M -10 ' +
                    (160 + n * 6) +
                    ' C 150 ' +
                    (220 - n * 5) +
                    ' 290 ' +
                    (12 + n * 10) +
                    ' 510 ' +
                    (70 - n * 6)
                  "
                  fill="none"
                  stroke="white"
                  stroke-width=".9"
                />
              </svg>
              <div
                class="vinyl"
                :class="{ spinning: context === 'radio' && playing }"
              >
                <span class="label" />
              </div>
              <div>
                <h2>
                  私人 FM
                  <Radio :size="25" />
                </h2>
                <span class="subtitle">随心漫游，遇见好音乐</span>
              </div>
              <div class="fm-buttons">
                <button
                  class="white-circle"
                  title="私人 FM"
                  @click.stop="radio()"
                >
                  <component
                    :is="context === 'radio' && playing ? Pause : Play"
                    :size="19"
                    fill="currentColor"
                  />
                </button>
                <button class="next" title="换一首" @click.stop="radio(true)">
                  <SkipForward :size="20" fill="currentColor" />
                </button>
              </div>
            </article>
          </div>
          <section>
            <div class="heading">
              <button class="more" @click="go('explore')">
                <h2>精选歌单</h2>
                <ChevronRight :size="21" />
              </button>
              <button class="sub" @click="batch++">
                <RefreshCw :size="15" />
                换一批
              </button>
            </div>
            <Cards :items="featured.slice(0, 6)" single :key="batch" />
          </section>
          <section>
            <div class="heading">
              <h2>推荐单曲</h2>
              <div class="actions">
                <button class="sub" @click="play(picks[0], picks)">
                  <Play :size="14" fill="currentColor" />
                  播放全部
                </button>
                <button class="sub" @click="mix++">
                  <RefreshCw :size="15" />
                  换一批
                </button>
              </div>
            </div>
            <Rows compact :ids="picks" :key="mix" />
          </section>
        </template>
        <template v-else-if="page === 'explore'">
          <h1>探索</h1>
          <div class="tags">
            <button
              v-for="t in tags"
              :class="{ active: t === genre }"
              @click="genre = t"
            >
              {{ t }}
            </button>
          </div>
          <Cards :items="explore" :key="genre" />
          <p v-if="!explore.length" class="empty">当前音源暂无此分类</p>
        </template>
        <template v-else-if="page === 'search'">
          <h1>“{{ route.key }}” 的搜索结果</h1>
          <section v-if="resultLists(route.key).length">
            <h2>歌单</h2>
            <Cards :items="resultLists(route.key)" />
          </section>
          <section v-if="results(route.key).length">
            <h2>单曲</h2>
            <Rows :ids="results(route.key)" />
          </section>
          <p
            class="empty"
            v-if="!results(route.key).length && !resultLists(route.key).length"
          >
            当前音源没有找到匹配的歌曲或歌单
          </p>
        </template>
        <template v-else>
          <div class="detail">
            <Art
              v-if="page === 'list' || selected"
              :art="collection.art ?? get(collection.ids[0])?.art"
            />
            <div>
              <h1>{{ collection.name }}</h1>
              <p>{{ collection.desc }} {{ collection.ids.length }} 首歌曲</p>
              <div class="actions">
                <button
                  v-if="collection.ids.length"
                  class="primary"
                  @click="play(collection.ids[0], collection.ids, page)"
                >
                  <Play :size="16" fill="currentColor" />
                  播放全部
                </button>
                <button
                  v-if="page === 'local'"
                  class="primary"
                  @click="fileInput.click()"
                >
                  <FolderPlus :size="17" />
                  导入音乐
                </button>
                <button
                  v-if="selected"
                  class="icon"
                  title="重命名"
                  @click="edit('rename')"
                >
                  <PenLine :size="17" />
                </button>
                <button
                  v-if="selected || (page === 'recent' && recent.length)"
                  :title="page === 'recent' ? '清空记录' : '删除歌单'"
                  class="icon"
                  @click="modal = 'erase'"
                >
                  <Trash2 :size="17" />
                </button>
              </div>
            </div>
          </div>
          <Rows :ids="collection.ids" :rank="page === 'charts'" />
          <div v-if="!collection.ids.length" class="empty">
            <Music2 />
            <p>
              {{
                page === 'local'
                  ? '选择电脑上的音频文件，音乐只保存在本机'
                  : page === 'custom'
                    ? '在歌曲的更多菜单中添加音乐'
                    : page === 'liked'
                      ? '点击歌曲旁的爱心，收藏喜欢的音乐'
                      : '这里还没有歌曲'
              }}
            </p>
          </div>
        </template>
      </div>
    </main>
    <input
      hidden
      type="file"
      ref="fileInput"
      multiple
      accept="audio/*,.flac,.mp3,.m4a,.wav"
      @change="
        importFiles([...$event.target.files]);
        $event.target.value = '';
      "
    />
    <PlayerBar v-model="panel" />
    <div
      v-if="pop === 'song'"
      class="popup song-menu"
      :style="position"
      @click="pop = ''"
    >
      <button @click="enqueue(actionId, true)">
        <ListEnd :size="16" />
        下一首播放
      </button>
      <button @click="enqueue(actionId)">
        <ListPlus :size="16" />
        添加到播放队列
      </button>
      <button @click="modal = 'add'">
        <FolderPlus :size="16" />
        添加到歌单
      </button>
      <button v-if="page === 'local'" @click="modal = 'remove'">
        <Trash2 :size="16" />
        移除本地音乐
      </button>
      <button
        v-if="selected"
        @click="selected.ids = selected.ids.filter((id) => id !== actionId)"
      >
        <Trash2 :size="16" />
        从歌单移除
      </button>
    </div>
    <Transition name="fade">
      <div v-if="modal" class="backdrop" @click.self="modal = ''">
        <div class="dialog" role="dialog" aria-modal="true">
          <button title="关闭" class="icon close" @click="modal = ''">
            <X :size="19" />
          </button>
          <template v-if="modal === 'settings'">
            <h2>设置</h2>
            <button class="pref" @click="dark = !dark">
              深色模式
              <span class="switch" :class="{ on: dark }" />
            </button>
            <div class="pref">
              播放 / 暂停
              <kbd>空格</kbd>
            </div>
            <div class="pref">
              上一首 / 下一首
              <kbd>Ctrl + ← / →</kbd>
            </div>
            <div class="pref">
              搜索
              <kbd>Ctrl + K</kbd>
            </div>
            <p>Luma Music · 前端预览版</p>
            <small>
              在线音源使用内置试听曲演示。收藏与本地导入数据保存在当前设备。
            </small>
          </template>
          <template v-if="modal === 'add'">
            <h2>添加到歌单</h2>
            <button class="pref blue" @click="edit('add')">
              创建新歌单
              <Plus :size="18" />
            </button>
            <button v-for="l in lists" class="pref" @click="addTo(l)">
              {{ l.name }}
              <small>{{ l.ids.length }} 首</small>
            </button>
          </template>
          <form v-if="modal === 'editor'" @submit.prevent="save">
            <h2>
              {{
                editType === 'profile'
                  ? '编辑昵称'
                  : editType === 'rename'
                    ? '重命名歌单'
                    : '创建歌单'
              }}
            </h2>
            <input
              type="text"
              v-model="text"
              maxlength="24"
              required
              ref="editor"
              :placeholder="
                editType === 'profile' ? '输入昵称' : '输入歌单名称'
              "
            />
            <button class="primary" :disabled="!text.trim()">保存</button>
          </form>
          <template v-if="modal === 'remove'">
            <h2>移除本地音乐？</h2>
            <p>同时从歌单和收藏中移除，电脑上的原文件会保留。</p>
            <button class="primary" @click="erase">移除</button>
          </template>
          <template v-if="modal === 'erase'">
            <h2>
              {{ page === 'recent' ? '清空最近播放？' : '删除这个歌单？' }}
            </h2>
            <p>此操作无法撤销。</p>
            <button class="primary" @click="erase">确定</button>
          </template>
        </div>
      </div>
    </Transition>
    <Transition name="fade">
      <div role="status" v-if="message" class="toast">
        {{ message }}
      </div>
    </Transition>
  </div>
</template>
