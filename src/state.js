import { computed, reactive, ref, watch } from 'vue';
import { usePlayer, saved } from './player';
import {
  albums,
  artists,
  charts,
  initialLists,
  playlists,
  rotate,
} from './catalog';

export const toast = reactive({ text: '', show: false });
let timeout;
export function notify(text) {
  toast.text = text;
  toast.show = true;
  clearTimeout(timeout);
  timeout = setTimeout(() => (toast.show = false), 2000);
}
export const p = reactive(usePlayer(notify));
export const user = saved('user', '听风者');
export const dark = saved('dark', true);
export const accent = saved('accent', 0);
export const lists = saved('lists', initialLists);
export const bookmarks = saved('bookmarks', []);
export const searches = saved('searches', []);
export const lyricFiles = saved('lyrics', {});
export const notes = saved('notes', {});
export const showWords = saved('showWords', true);
export const source = ref(0);
export const today = ref(new Date());
setInterval(() => (today.value = new Date()), 60000);
export const swatches = [
  ['丁香紫', '#d6b0fa', '#7c4fd6'],
  ['天空蓝', '#8ec5ff', '#2f7de1'],
  ['薄荷绿', '#8fe3c0', '#1f9e6e'],
  ['阳光黄', '#f6c453', '#c88a0a'],
  ['玫瑰粉', '#ff9eb5', '#d6406a'],
  ['火焰橙', '#ff9a5c', '#d9601e'],
];
watch(
  [dark, accent],
  () => {
    const root = document.documentElement;
    root.dataset.theme = dark.value ? 'dark' : 'light';
    root.style.setProperty(
      '--accent',
      swatches[accent.value][dark.value ? 1 : 2],
    );
  },
  { immediate: true },
);
export const ui = reactive({
  dialog: '',
  menu: null,
  stage: '',
  item: null,
  importer: null,
  folder: null,
  back: false,
  forward: false,
});
export const local = computed(() => p.library.filter((t) => t.source === 4));
export const catalog = computed(() =>
  p.library.filter((t) => !source.value || t.source === source.value),
);
export const matches = (id) =>
  !!p.get(id) && (!source.value || p.get(id).source === source.value);
export const available = computed(() =>
  catalog.value.filter((t) => t.source !== 4).map((t) => t.id),
);
export const daily = computed(() => {
  const shifted = new Date(today.value.getTime() - 6 * 3600 * 1000);
  const day =
    shifted.getFullYear() * 372 + shifted.getMonth() * 31 + shifted.getDate();
  const base = [
    3, 7, 11, 0, 5, 12, 4, 6, 1, 2, 10, 13, 15, 17, 9, 16, 14, 8,
  ].filter(matches);
  return [...base.slice(0, 3), ...rotate(base.slice(3), day)];
});
export const station = computed(() =>
  [8, 1, 11, 12, 15, 0, 17, 4, 5, 9, 16, 7, 3, 2, 10, 6, 13, 14].filter(
    matches,
  ),
);
export const modes = computed(() => playlists.slice(12).map(filterList));
export function filterList(l) {
  return { ...l, ids: l.ids.filter(matches) };
}
export const shelves = computed(() =>
  playlists
    .slice(0, 12)
    .map(filterList)
    .filter((l) => l.ids.length),
);
export const myLists = computed(() =>
  lists.value.map((l) => ({
    ...l,
    type: 'playlist',
    ids: l.ids.filter(p.get),
    art: p.get(l.ids[0])?.art ?? -1,
    desc: l.ids.length + ' 首歌曲',
    mine: true,
  })),
);
export const favorites = computed(() => ({
  type: 'playlist',
  id: 'liked',
  name: '我喜欢的音乐',
  art: p.get(p.liked[0])?.art ?? -1,
  ids: p.liked.filter(p.get),
  mine: false,
  desc: '喜欢的歌曲',
}));
export const personal = computed(() => [favorites.value, ...myLists.value]);
export function lookup(type, id) {
  let item;
  if (type === 'album') item = albums.find((i) => i.id === Number(id));
  else if (type === 'artist') item = artists.find((i) => i.id === Number(id));
  else
    item =
      personal.value.find((i) => i.id === id) ||
      [...playlists, ...charts].find((i) => i.id === Number(id));
  return item;
}
export const pathOf = (item) => '/' + item.type + '/' + item.id;
export const hasSaved = (item) => bookmarks.value.includes(pathOf(item));
export function saveItem(item) {
  const path = pathOf(item);
  const add = !hasSaved(item);
  if (add) bookmarks.value.unshift(path);
  else bookmarks.value = bookmarks.value.filter((s) => s !== path);
  notify(add ? '已添加到音乐库' : '已从音乐库移除');
  p.chime(add);
}
export function savedOf(type) {
  return bookmarks.value
    .filter((s) => s.startsWith('/' + type + '/'))
    .map((s) => lookup(type, s.split('/')[2]))
    .filter(Boolean);
}
export function playList(item, random = false) {
  const ids = item.ids.filter(p.get);
  if (!ids.length) return notify('这里还没有歌曲');
  if (random) {
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
  }
  if (
    p.context === item.name &&
    !random &&
    ids.includes(p.currentId) &&
    ids.join() === p.queue.join()
  )
    return p.toggle();
  p.play(ids[0], ids, item.name);
}
export function menuAt(event, items) {
  event.preventDefault();
  event.stopPropagation();
  const rect = event.currentTarget.getBoundingClientRect();
  ui.menu = {
    x: event.clientX || rect.left,
    y: event.clientY || rect.bottom,
    items: items.filter(Boolean),
  };
}
export function openDialog(kind, item = null) {
  ui.dialog = kind;
  ui.item = item;
  ui.menu = null;
}
export function trackMenu(event, song, customId) {
  const id = song.id;
  const list = lists.value.find((item) => item.id === customId);
  const liked = p.liked.includes(id);
  menuAt(event, [
    ['next', '下一首播放', () => p.enqueue(id, true)],
    ['queue', '加入播放队列', () => p.enqueue(id)],
    ['plus', '添加到歌单', () => openDialog('add', song)],
    [
      liked ? 'heart-filled' : 'heart',
      liked ? '取消喜欢' : '喜欢',
      () => p.like(id),
    ],
    song.albumId && ['music', '查看专辑', '/album/' + song.albumId],
    song.artistId && ['user', '查看艺人', '/artist/' + song.artistId],
    list && [
      'trash',
      '从歌单移除',
      () => {
        list.ids = list.ids.filter((i) => i !== id);
        notify('已从歌单移除');
      },
    ],
    song.source === 4 && [
      'trash',
      '移除本地音乐',
      () => openDialog('remove', song),
    ],
  ]);
}
export function collectionMenu(event, item) {
  const mine = lists.value.find((list) => list.id === item.id);
  menuAt(event, [
    ['play', '播放', () => playList(item)],
    ['shuffle', '随机播放', () => playList(item, true)],
    !mine &&
      item.id !== 'liked' && [
        'heart',
        hasSaved(item) ? '取消收藏' : '加入音乐库',
        () => saveItem(item),
      ],
    mine && ['edit', '重命名', () => openDialog('rename', mine)],
    mine && ['trash', '删除歌单', () => openDialog('delete', mine)],
  ]);
}
export function parseLrc(text) {
  const result = [];
  const offset = Number(text.match(/\[offset:([+-]?\d+)\]/i)?.[1] || 0) / 1000;
  for (const line of text.split(/\r?\n/)) {
    const content = line.replace(/\[[^\]]*\]/g, '').trim();
    if (!content) continue;
    for (const stamp of line.matchAll(/\[(\d+):(\d{1,2}(?:\.\d+)?)\]/g)) {
      result.push({
        time: Math.max(0, Number(stamp[1]) * 60 + Number(stamp[2]) - offset),
        content,
      });
    }
  }
  // Parallel LRC lines with matching timestamps carry the translation.
  const lines = [];
  for (const entry of result.sort((a, b) => a.time - b.time)) {
    const last = lines.at(-1);
    if (last?.time === entry.time) {
      if (last.content !== entry.content) last.translation = entry.content;
    } else lines.push(entry);
  }
  return lines;
}
export const lyrics = computed(() => lyricFiles.value[p.currentId] || []);
export const activeLine = computed(() =>
  lyrics.value.findLastIndex((l) => l.time <= p.elapsed),
);
export async function addLyrics(file, song) {
  if (!file || !song) return;
  if (file.size > 512 * 1024) return notify('歌词文件过大');
  try {
    const lines = parseLrc(await file.text());
    if (!lines.length) return notify('请选择含时间标记的 LRC 歌词');
    lyricFiles.value[song.id] = lines;
    notify('已添加歌词 · ' + song.name);
  } catch {
    notify('无法读取歌词文件');
  }
}
