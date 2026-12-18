import { ref, computed, watch } from 'vue';
import { entries, set, del } from 'idb-keyval';
import { tracks } from './catalog';
import { soundEngine, presets } from './sound';
import { parseBlob } from 'music-metadata';
export function saved(key, fallback) {
  const name = 'luma:' + key;
  let initial;
  try {
    initial = JSON.parse(localStorage.getItem(name));
  } catch {}
  const state = ref(initial ?? fallback);
  watch(
    state,
    (v) => {
      try {
        localStorage.setItem(name, JSON.stringify(v));
      } catch {}
    },
    { deep: true },
  );
  return state;
}
export function usePlayer(notify) {
  const library = ref([...tracks]),
    recent = saved('recent', []),
    liked = saved('liked', [0, 1, 4]);
  const byId = computed(
    () => new Map(library.value.map((song) => [song.id, song])),
  );
  const get = (id) => byId.value.get(id);
  const queue = ref([
    8, 3, 6, 2, 1, 7, 5, 4, 0, 17, 10, 9, 13, 15, 16, 11, 14, 12,
  ]);
  const currentId = ref(8),
    current = computed(() => get(currentId.value));
  const playing = ref(false),
    elapsed = ref(0),
    volume = saved('volume', 0.68),
    muted = ref(false);
  const shuffle = ref(false),
    repeat = ref(0),
    context = ref('');
  const audio = new Audio();
  const tones = saved('sounds', true);
  const gains = saved('eq', [...presets.原声]);
  const speed = saved('speed', 1);
  const { resume, chime } = soundEngine(audio, gains, tones, volume, muted);
  const sleepUntil = ref(0);
  let sleepTimeout, fadeInterval;
  function sleep(minutes) {
    clearTimeout(sleepTimeout);
    clearInterval(fadeInterval);
    sleepUntil.value = minutes ? Date.now() + minutes * 60000 : 0;
    if (minutes)
      sleepTimeout = setTimeout(
        () => {
          fadeInterval = setInterval(() => {
            adjust();
            if (Date.now() >= sleepUntil.value) {
              clearInterval(fadeInterval);
              audio.pause();
              sleepUntil.value = 0;
              adjust();
              notify('定时播放已结束');
            }
          }, 100);
        },
        Math.max(0, minutes * 60000 - 10000),
      );
    adjust();
    notify(minutes ? minutes + ' 分钟后暂停播放' : '已关闭定时暂停');
  }
  watch(
    speed,
    (value) => {
      audio.playbackRate = value;
      audio.defaultPlaybackRate = value;
    },
    { immediate: true },
  );
  audio.preload = 'metadata';
  audio.src = current.value.url;
  function adjust() {
    const remaining = sleepUntil.value ? sleepUntil.value - Date.now() : 10000;
    audio.volume = volume.value * Math.max(0, Math.min(1, remaining / 10000));
    audio.muted = muted.value;
  }
  adjust();
  watch([volume, muted], adjust);
  audio.ontimeupdate = () => {
    elapsed.value = audio.currentTime;
  };
  audio.onloadedmetadata = () => {
    if (isFinite(audio.duration)) current.value.duration = audio.duration;
  };
  audio.onplaying = () => {
    playing.value = true;
    recent.value = [
      currentId.value,
      ...recent.value.filter((id) => id !== currentId.value),
    ];
    if ('mediaSession' in navigator)
      navigator.mediaSession.metadata = new MediaMetadata({
        title: current.value.name,
        artist: current.value.artist,
      });
  };
  audio.onpause = () => (playing.value = false);
  function seek(t) {
    audio.currentTime = elapsed.value = Math.max(
      0,
      Math.min(Number(t), current.value.duration || 0),
    );
  }
  function play(id = currentId.value, ids = null, label = '') {
    if (!get(id)) return;
    resume();
    if (ids?.length) {
      upNext = undefined;
      queue.value = [...new Set(ids)].filter(get);
      context.value = label;
    }
    if (!queue.value.includes(id)) queue.value.push(id);
    if (id !== currentId.value) {
      currentId.value = id;
      elapsed.value = 0;
      audio.src = current.value.url;
    }
    audio.play().catch((e) => {
      if (e.name !== 'AbortError') notify('无法播放，请检查音频格式');
    });
  }
  function toggle() {
    audio.paused ? play() : audio.pause();
  }
  let upNext;
  function skip(dir = 1) {
    const q = queue.value,
      n = q.length,
      i = q.indexOf(currentId.value);
    const offset =
      shuffle.value && dir > 0 && n > 1
        ? 1 + Math.floor(Math.random() * (n - 1))
        : dir;
    const to = dir > 0 && q.includes(upNext) ? upNext : q[(i + offset + n) % n];
    upNext = undefined;
    if (to === currentId.value) seek(0);
    play(to);
  }
  audio.onended = () => {
    if (repeat.value === 2) {
      seek(0);
      play();
    } else if (
      !repeat.value &&
      !shuffle.value &&
      currentId.value === queue.value.at(-1)
    ) {
      seek(0);
      playing.value = false;
    } else skip();
  };
  if ('mediaSession' in navigator) {
    const handlers = {
      play: () => play(),
      pause: () => audio.pause(),
      previoustrack: () => skip(-1),
      nexttrack: () => skip(),
      seekto: (event) => seek(event.seekTime),
    };
    for (const [action, handler] of Object.entries(handlers)) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        /* Some platforms expose only play and pause. */
      }
    }
  }
  function enqueue(id, next = false) {
    if (id === currentId.value) return notify('当前正在播放这首歌');
    const q = queue.value.filter((x) => x !== id);
    q.splice(next ? q.indexOf(currentId.value) + 1 : q.length, 0, id);
    queue.value = q;
    if (next) upNext = id;
    else if (upNext === id) upNext = undefined;
    notify(next ? '已设为下一首' : '已添加到播放队列');
  }
  function like(id) {
    if (liked.value.includes(id))
      liked.value = liked.value.filter((v) => v !== id);
    else liked.value.unshift(id);
    chime(liked.value.includes(id));
  }
  async function removeFile(id) {
    const track = get(id);
    if (track?.source !== 4) return false;
    try {
      await del(id);
    } catch {
      notify('未能移除，请检查本地存储权限');
      return false;
    }
    const remaining = queue.value.filter((item) => item !== id);
    queue.value = remaining.length ? remaining : [tracks[0].id];
    if (currentId.value === id) {
      audio.pause();
      playing.value = false;
      currentId.value = queue.value[0];
      elapsed.value = 0;
      context.value = '';
      audio.src = current.value.url;
    }
    liked.value = liked.value.filter((item) => item !== id);
    recent.value = recent.value.filter((item) => item !== id);
    library.value = library.value.filter((item) => item.id !== id);
    URL.revokeObjectURL(track.url);
    if (typeof track.art === 'string') URL.revokeObjectURL(track.art);
    return true;
  }
  async function addFile(id, file) {
    const url = URL.createObjectURL(file);
    const parts = file.name.replace(/\.[^.]+$/, '').split(' - ');
    const name = parts.pop();
    const track = {
      id,
      filename: file.name,
      path: file.webkitRelativePath || file.name,
      album: '本地音乐',
      artistId: 0,
      artist: parts.join(' - ') || '本地音乐',
      name,
      url,
      art: -1,
      source: 4,
      duration: 0,
    };
    library.value.push(track);
    try {
      const { common, format } = await parseBlob(file);
      const item = get(id);
      if (!item) return;
      item.name = common.title || item.name;
      item.artist = common.artist || item.artist;
      item.album = common.album || item.album;
      const pic = common.picture?.[0];
      if (pic)
        item.art = URL.createObjectURL(
          new Blob([pic.data], { type: pic.format }),
        );
      if (format.duration) {
        item.duration = format.duration;
        return;
      }
    } catch {
      /* Browser decoders also support files without tags. */
    }
    const probe = new Audio();
    probe.preload = 'metadata';
    probe.onloadedmetadata = () => {
      if (get(id) && isFinite(probe.duration))
        get(id).duration = probe.duration;
    };
    probe.src = url;
  }
  entries()
    .then((pairs) =>
      pairs.forEach(([id, file]) => {
        if (file instanceof File && !get(id)) addFile(id, file);
      }),
    )
    .catch(() => {});
  const importing = ref(null);
  async function importFiles(files) {
    if (importing.value) return false;
    const audioFiles = files.filter(
      (f) =>
        f.type.startsWith('audio/') ||
        /\.(mp3|flac|wav|m4a|ogg|opus|aac)$/i.test(f.name),
    );
    importing.value = { processed: 0, total: audioFiles.length, cancel: false };
    let count = 0,
      persistent = true;
    for (const file of audioFiles) {
      if (importing.value.cancel) break;
      importing.value.processed++;
      const id = file.name + '-' + file.size + '-' + file.lastModified;
      if (get(id)) continue;
      addFile(id, file);
      try {
        await set(id, file);
      } catch {
        persistent = false;
      }
      count++;
    }
    const cancelled = importing.value.cancel;
    importing.value = null;
    notify(
      cancelled
        ? '已停止 · 导入了 ' + count + ' 首音乐'
        : count
          ? '已导入 ' + count + ' 首音乐' + (persistent ? '' : '，仅本次可用')
          : '未发现新的音频文件',
    );
    return !cancelled;
  }
  return {
    tones,
    gains,
    speed,
    sleep,
    sleepUntil,
    chime,
    library,
    get,
    recent,
    liked,
    queue,
    current,
    currentId,
    playing,
    elapsed,
    volume,
    muted,
    shuffle,
    repeat,
    context,
    seek,
    play,
    toggle,
    skip,
    enqueue,
    like,
    importing,
    importFiles,
    removeFile,
  };
}
