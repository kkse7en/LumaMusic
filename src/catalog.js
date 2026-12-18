const clips = import.meta.glob('./assets/*.mp3', {
  eager: true,
  import: 'default',
  query: '?url',
});
export const sources = [
  '全部音源',
  '网易云音乐',
  'QQ 音乐',
  '酷狗音乐',
  '本地音乐',
];
export const tracks = [
  ['夏日来信', '南岛放映室', 1, 87],
  ['告别练习', '林以安', 2, 102],
  ['Sunset Boulevard', 'Luca Ray', 3, 79],
  ['潮汐之间', '海盐电台', 2, 117],
  ['Good Vibes', 'Mori Beats', 1, 90],
  ['花与风', '小森日和', 3, 98],
  ['旷野来风', '陈屿', 1, 106],
  ['Redline', 'Atlas Drive', 2, 73],
  ['Midnight Rain', 'Neon Theory', 3, 83],
].map(([name, artist, source, duration], id) => ({
  id,
  name,
  artist,
  source,
  duration,
  art: id,
  url: clips['./assets/' + id + '.mp3'],
}));
export const playlists = [
  ['夏日入侵计划', '清新 · 独立流行', '128.6万', [0, 5, 6, 4, 2]],
  ['温柔而坚定的她', '华语 · 流行', '86.2万', [1, 5, 0, 3]],
  ['落日飞车公路电台', '欧美 · 复古', '216.3万', [2, 7, 8, 6]],
  ['深夜，和自己独处', '治愈 · 纯音乐', '75.8万', [3, 1, 8, 0, 6]],
  ['今天也要好心情', '轻松 · Lo-Fi', '98.4万', [4, 2, 0, 5, 7]],
  ['花开时，风也温柔', '浪漫 · 日系', '64.5万', [5, 1, 4, 0]],
  ['路过人间的风', '民谣 · 华语', '57.1万', [6, 3, 5, 1]],
  ['公路狂想曲', '运动 · 电子', '136万', [7, 2, 4, 8]],
  ['霓虹都市漫游', '夜晚 · R&B', '90.6万', [8, 3, 7, 4, 1]],
].map(([name, desc, count, ids], art) => ({ name, desc, count, ids, art }));
export const initialLists = [
  { id: 'dusk', name: '日落之前', ids: [2, 3, 0, 6] },
  { id: 'night', name: '深夜漫游', ids: [8, 7, 1, 3] },
  { id: 'chill', name: '放空的周末', ids: [5, 0, 4] },
];
export const clock = (seconds) =>
  Math.floor(seconds / 60) +
  ':' +
  String(Math.floor(seconds % 60)).padStart(2, '0');
