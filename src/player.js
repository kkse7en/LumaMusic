import { ref, computed, watch } from 'vue';
import { entries, set, del } from 'idb-keyval';
import { tracks } from './catalog';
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
  const get = (id) => library.value.find((item) => item.id === id);
  const queue = ref([6, 8, 0, 1, 2, 3, 4, 5, 7]);
  const currentId = ref(6),
    current = computed(() => get(currentId.value));
  const playing = ref(false),
    elapsed = ref(0),
    volume = saved('volume', 0.68),
    muted = ref(false);
  const shuffle = ref(false),
    repeat = ref(0),
    context = ref('');
  const audio = new Audio();
  audio.preload = 'metadata';
  audio.src = current.value.url;
  function adjust() {
    audio.volume = volume.value;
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
    audio.currentTime = elapsed.value = Number(t);
  }
  function play(id = currentId.value, ids = null, label = '') {
    if (!get(id)) return;
    if (ids?.length) {
      queue.value = [...new Set(ids)];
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
  function skip(dir = 1) {
    const q = queue.value,
      n = q.length,
      i = q.indexOf(currentId.value);
    const offset =
      shuffle.value && dir > 0 && n > 1
        ? 1 + Math.floor(Math.random() * (n - 1))
        : dir;
    const to = q[(i + offset + n) % n];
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
  function enqueue(id, next = false) {
    if (id === currentId.value) return notify('当前正在播放这首歌');
    const q = queue.value.filter((x) => x !== id);
    q.splice(next ? q.indexOf(currentId.value) + 1 : q.length, 0, id);
    queue.value = q;
    notify(next ? '已设为下一首' : '已添加到播放队列');
  }
  function like(id) {
    if (liked.value.includes(id))
      liked.value = liked.value.filter((v) => v !== id);
    else liked.value.unshift(id);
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
      currentId.value = queue.value[0];
      elapsed.value = 0;
      context.value = '';
      audio.src = current.value.url;
    }
    liked.value = liked.value.filter((item) => item !== id);
    recent.value = recent.value.filter((item) => item !== id);
    library.value = library.value.filter((item) => item.id !== id);
    URL.revokeObjectURL(track.url);
    return true;
  }
  function addFile(id, file) {
    const url = URL.createObjectURL(file);
    const parts = file.name.replace(/\.[^.]+$/, '').split(' - ');
    const name = parts.pop();
    const track = {
      id,
      artist: parts.join(' - ') || '本地音乐',
      name,
      url,
      art: -1,
      source: 4,
      duration: 0,
    };
    library.value.push(track);
    const probe = new Audio();
    probe.preload = 'metadata';
    probe.onloadedmetadata = () => {
      if (isFinite(probe.duration)) get(id).duration = probe.duration;
    };
    probe.src = url;
  }
  entries()
    .then((pairs) =>
      pairs.forEach(([id, file]) => {
        if (!get(id)) addFile(id, file);
      }),
    )
    .catch(() => {});
  async function importFiles(files) {
    let count = 0,
      persistent = true;
    for (const file of files) {
      if (
        !file.type.startsWith('audio/') &&
        !/\.(mp3|flac|wav|m4a|ogg)$/i.test(file.name)
      )
        continue;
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
    notify(
      count
        ? '已导入 ' + count + ' 首音乐' + (persistent ? '' : '，仅本次可用')
        : '未发现新的音频文件',
    );
  }
  return {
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
    importFiles,
    removeFile,
  };
}
