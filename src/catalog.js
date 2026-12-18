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
export const colors = [
  '#285978',
  '#634957',
  '#b6461b',
  '#123855',
  '#8e5225',
  '#ae616e',
  '#47616c',
  '#ad1726',
  '#622761',
  '#86489b',
  '#0d495b',
  '#cc580f',
  '#406580',
  '#935321',
  '#79265d',
  '#23554b',
  '#8e1f23',
  '#b2554c',
  '#871233',
  '#124b85',
  '#365667',
  '#536174',
  '#434347',
  '#59815a',
  '#642989',
  '#b24d3d',
  '#13518f',
];
export const clock = (seconds) =>
  Math.floor(seconds / 60) +
  ':' +
  String(Math.floor(seconds % 60)).padStart(2, '0');
export const initialLists = [
  { id: 'dusk', name: '日落之前', ids: [2, 3, 0, 6] },
  { id: 'night', name: '深夜漫游', ids: [8, 7, 1, 3] },
  { id: 'chill', name: '放空的周末', ids: [5, 0, 4] },
];
const records = [
  // artist, portrait, album, sleeve, year, source, tracks
  ['南岛放映室', 22, '岛屿放映厅', 0, 2025, 1, '夏日来信', '六点的海风'],
  ['林以安', 16, '未寄出的信', 1, 2024, 2, '告别练习', '从此以后'],
  ['Luca Ray', 21, 'Golden Hour', 2, 2023, 3, 'Sunset Boulevard', 'Malibu'],
  ['海盐电台', 20, '蓝色时刻', 10, 2026, 2, '潮汐之间', '深蓝潜行'],
  ['Mori Beats', 11, 'Good Vibes', 4, 2025, 1, 'Good Vibes', 'Slow Drip'],
  ['小森日和', 23, '花与风', 5, 2024, 3, '花与风', '遠い春'],
  ['陈屿', 6, '旷野来风', 6, 2022, 1, '旷野来风', '山雨欲来'],
  ['Atlas Drive', 24, 'Redline', 7, 2021, 2, 'Redline', 'Overdrive'],
  ['Neon Theory', 19, 'After Hours', 18, 2026, 3, 'Midnight Rain', 'Nightfall'],
];
const durations = [
  87, 102, 79, 117, 90, 98, 106, 73, 83, 52, 61, 45, 72, 54, 57, 59, 44, 49,
];
export const artists = records.map(
  ([name, art, album, cover, year, source], i) => ({
    id: i + 1,
    name,
    art,
    source,
    ids: [i, i + 9],
    desc: album,
    type: 'artist',
  }),
);
export const albums = records.map(([artist, , name, art, year, source], i) => ({
  id: i + 1,
  name,
  artist,
  artistId: i + 1,
  art,
  year,
  source,
  ids: [i, i + 9],
  desc: artist,
  type: 'album',
}));
export const tracks = durations.map((duration, id) => {
  const index = id % 9,
    album = albums[index];
  return {
    id,
    name: records[index][id < 9 ? 6 : 7],
    artist: album.artist,
    artistId: album.artistId,
    album: album.name,
    albumId: album.id,
    art: album.art,
    source: album.source,
    duration,
    url: clips['./assets/' + id + '.mp3'],
  };
});
export const playlists = [
  [
    '今日热门',
    '正在流行的旋律',
    9,
    '流行',
    [7, 0, 8, 4, 2, 1, 16, 5, 12, 13, 6, 14],
  ],
  ['轻松惬意', '海风吹过车窗', 12, '轻松', [5, 0, 9, 3, 4, 14, 13, 2, 10]],
  [
    '纯粹专注',
    '给思绪留一点空间',
    26,
    '纯音乐',
    [12, 3, 5, 13, 4, 6, 17, 1, 10],
  ],
  ['深夜 R&B', '夜色里的律动', 14, '夜晚', [8, 17, 4, 7, 1, 10, 16, 12, 13]],
  ['公路旅行', '沿着海岸向南', 17, '旅行', [2, 6, 0, 7, 11, 15, 8, 5, 1]],
  ['咖啡馆时光', '午后的慢节拍', 13, '轻松', [13, 4, 1, 0, 5, 3, 10, 9, 11]],
  ['雨天爵士', '听雨落在窗外', 15, '纯音乐', [3, 1, 5, 8, 13, 6, 12, 10, 14]],
  ['她的声音', '温柔而坚定', 16, '流行', [1, 5, 3, 10, 14, 12, 0, 9]],
  ['黄昏漫步', '落日还没走远', 25, '夜晚', [2, 15, 11, 6, 12, 1, 4, 14]],
  ['独立浪潮', '把音量开大一点', 22, '摇滚', [16, 6, 15, 7, 17, 0, 2, 1, 9]],
  ['夏日入侵计划', '六月的第一封信', 0, '旅行', [0, 5, 6, 4, 2, 7, 9, 10, 11]],
  ['好心情补给站', '给周末充电', 4, '轻松', [4, 0, 7, 2, 3, 8, 5, 6, 10]],
  ['深夜频道', '适合夜晚的慢歌', 20, '夜晚', [1, 8, 17, 3, 15, 14, 4, 12]],
  ['随便走走', '从你喜欢的歌开始', 19, '轻松', [4, 1, 0, 3, 11, 14, 9, 7, 5]],
  ['回到夏天', '那些年循环的歌', 23, '流行', [5, 0, 9, 1, 2, 3, 4, 14, 6]],
].map(([name, desc, art, tag, ids], i) => ({
  name,
  desc,
  art,
  tag,
  ids,
  id: i + 1,
  type: 'playlist',
}));
export const charts = ['热歌榜', '新歌榜', '飙升榜', '独立榜'].map(
  (name, i) => ({
    id: i + 101,
    type: 'playlist',
    name,
    art: [11, 23, 7, 22][i],
    desc: '每日更新',
    tag: '排行榜',
    ids: [
      [8, 0, 1, 7, 5, 4, 6, 2, 3, 17, 16, 12],
      [12, 17, 3, 8, 4, 13, 0, 9, 14, 5, 10],
      [16, 2, 11, 6, 8, 17, 9, 0, 10, 7],
      [15, 6, 7, 16, 4, 5, 2, 3, 1, 0],
    ][i],
  }),
);
export const rotate = (list, n) =>
  list.length
    ? list.slice(n % list.length).concat(list.slice(0, n % list.length))
    : [];
