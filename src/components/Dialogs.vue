<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { sources } from '../catalog';
import {
  ui,
  p,
  lists,
  notify,
  openDialog,
  source,
  user,
  lyricFiles,
  notes,
} from '../state';
defineEmits(['source']);
const router = useRouter();
const mode = ui.dialog;
const titles = {
  sources: '切换音源',
  profile: '编辑昵称',
  rename: '重命名歌单',
  new: '创建歌单',
  add: '添加到歌单',
  make: '创建歌单',
  delete: '删除歌单？',
  remove: '移除本地音乐？',
  recent: '清空最近播放？',
  timer: '定时暂停',
};
const input = ref(),
  dialog = ref();
const name = ref(
  mode === 'profile' ? user.value : mode === 'rename' ? ui.item.name : '',
);
onMounted(() => {
  dialog.value.showModal();
  input.value?.select();
});
onBeforeUnmount(() => dialog.value?.close());
function add(list) {
  if (list.ids.includes(ui.item.id)) {
    ui.dialog = '';
    return notify('歌曲已在歌单中');
  }
  list.ids.unshift(ui.item.id);
  p.chime();
  notify('已添加到「' + list.name + '」');
  ui.dialog = '';
}
function save() {
  if (!name.value.trim()) return;
  if (mode === 'profile') user.value = name.value.trim();
  else if (mode === 'rename') ui.item.name = name.value.trim();
  else {
    const item = { id: 'l' + Date.now(), name: name.value.trim(), ids: [] };
    lists.value.unshift(item);
    if (mode === 'make') add(item);
    else router.push('/playlist/' + item.id);
  }
  ui.dialog = '';
}
async function erase() {
  if (mode === 'delete') {
    lists.value = lists.value.filter((l) => l.id !== ui.item.id);
    if (router.currentRoute.value.params.id === ui.item.id)
      router.replace('/library/playlists');
  } else if (mode === 'recent') p.recent = [];
  else {
    const id = ui.item.id;
    if (await p.removeFile(id)) {
      for (const l of lists.value) l.ids = l.ids.filter((x) => x !== id);
      delete lyricFiles.value[id];
      delete notes.value[id];
    }
  }
  ui.dialog = '';
}
const updating = ref(false);
</script>
<template>
  <dialog
    ref="dialog"
    @cancel.prevent="ui.dialog = ''"
    @click.self="ui.dialog = ''"
  >
    <div class="modal">
      <div class="heading">
        <h2>{{ titles[mode] }}</h2>
        <ButtonIcon title="关闭" @click="ui.dialog = ''">
          <svg-icon icon-class="close" :size="18" />
        </ButtonIcon>
      </div>
      <template v-if="mode === 'sources'">
        <button
          class="choice"
          v-for="(name, i) in sources"
          :key="i"
          @click="$emit('source', i)"
        >
          <svg-icon :icon-class="i === 4 ? 'folder' : 'music'" :size="20" />
          {{ name }}
          <svg-icon
            v-if="source === i"
            class="tick"
            icon-class="check"
            :size="18"
          />
        </button>
        <p>在线音源使用内置试听曲演示。本地音乐支持从设备导入。</p>
      </template>
      <template v-else-if="mode === 'add'">
        <button class="choice" @click="openDialog('make', ui.item)">
          <svg-icon icon-class="plus" />
          创建新歌单
        </button>
        <button v-for="l in lists" class="choice" @click="add(l)">
          <Art :art="p.get(l.ids[0])?.art" />
          {{ l.name }}
          <svg-icon
            v-if="l.ids.includes(ui.item.id)"
            icon-class="check"
            class="tick"
          />
        </button>
      </template>
      <template v-else-if="['delete', 'recent', 'remove'].includes(mode)">
        <p>
          {{
            mode === 'remove'
              ? '移除应用内的副本和关联记录，设备上的原文件会保留。'
              : '此操作无法撤销。'
          }}
        </p>
        <div class="actions">
          <button class="option" @click="ui.dialog = ''">取消</button>
          <button
            class="pill"
            :disabled="updating"
            @click="
              updating = true;
              erase();
            "
          >
            {{ mode === 'remove' ? '移除' : '确定' }}
          </button>
        </div>
      </template>
      <template v-else-if="mode === 'timer'">
        <button
          v-for="n in [15, 30, 45, 60, 90, 0]"
          class="choice"
          @click="
            p.sleep(n);
            ui.dialog = '';
          "
        >
          {{ n ? n + ' 分钟后' : '关闭定时暂停' }}
        </button>
      </template>
      <form v-else @submit.prevent="save">
        <input
          ref="input"
          class="filter"
          type="text"
          maxlength="24"
          v-model="name"
          required
          :placeholder="mode === 'profile' ? '输入昵称' : '输入歌单名称'"
        />
        <div class="actions">
          <button class="pill" :disabled="!name.trim()">保存</button>
        </div>
      </form>
    </div>
  </dialog>
</template>
<style scoped>
dialog {
  position: fixed;
  border: 0;
  border-radius: 24px;
  padding: 0;
  background: var(--surface);
  color: var(--ink);
  width: min(390px, 92vw);
  max-height: 80dvh;
  box-shadow: 0 20px 80px #0005;
  animation: appear 0.24s;
}
dialog::backdrop {
  background: #05050988;
  backdrop-filter: blur(5px);
}
.modal {
  padding: 22px;
}
.choice {
  width: 100%;
  justify-content: flex-start;
  gap: 12px;
  min-height: 46px;
  padding: 7px 12px;
  border-radius: 13px;
  text-align: left;
  overflow-wrap: anywhere;
}
.choice:hover {
  background: var(--hover);
}
.tick {
  margin-left: auto;
  color: var(--accent);
}
.choice .art {
  width: 36px;
  border-radius: 6px;
}
.actions {
  margin-top: 24px;
  justify-content: flex-end;
}
.filter {
  width: 100%;
  background: var(--raised);
}
p {
  font-size: 13px;
  color: var(--muted);
  margin: 14px 6px 6px;
  line-height: 1.65;
}
</style>
