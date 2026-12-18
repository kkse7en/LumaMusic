<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import {
  p,
  openDialog,
  user,
  dark,
  accent,
  swatches,
  showWords,
} from '../state';
import { bands, presets } from '../sound';
const route = useRoute();
const tab = computed(() => route.params.tab || 'general');
const links = [
  ['general', '通用', 'settings'],
  ['sound', '音效', 'headphones'],
  ['shortcuts', '快捷键', 'keyboard'],
  ['about', '关于', 'info'],
];
const shortcuts = [
  ['播放 / 暂停', 'Space'],
  ['上一首 / 下一首', 'Ctrl + ← / →'],
  ['调节音量', 'Ctrl + ↑ / ↓'],
  ['喜欢当前歌曲', 'Ctrl + L'],
  ['搜索', 'Ctrl + K'],
  ['导入本地音乐', 'Ctrl + O'],
  ['打开设置', 'Ctrl + ,'],
  ['收起弹窗 / 播放页', 'Esc'],
];
const named = computed(
  () =>
    Object.keys(presets).find((k) =>
      presets[k].every((x, i) => x === p.gains[i]),
    ) || '自定义',
);
const timer = computed(() =>
  p.sleepUntil
    ? new Date(p.sleepUntil).toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
      }) + ' 暂停'
    : '关闭',
);
</script>
<template>
  <div>
    <h1>设置</h1>
    <div class="settings">
      <div class="options">
        <button
          v-for="[key, name, icon] in links"
          @click="$router.replace('/settings/' + key)"
          :class="{ selected: tab === key }"
        >
          <svg-icon :icon-class="icon" :size="20" />
          {{ name }}
        </button>
      </div>
      <div v-if="tab === 'general'" class="general">
        <div>
          <h2>外观</h2>
          <div class="group">
            <div class="pref">
              主题色
              <div class="swatches">
                <button
                  v-for="([title, night, day], i) in swatches"
                  :title="title"
                  :class="{ picked: accent === i }"
                  :style="{ background: dark ? night : day }"
                  @click="accent = i"
                />
              </div>
            </div>
            <button class="pref" @click="dark = !dark">
              深色模式
              <span class="switch" :class="{ on: dark }" />
            </button>
          </div>
          <h2>歌词</h2>
          <div class="group">
            <button class="pref" @click="showWords = !showWords">
              在迷你播放器显示歌词
              <span class="switch" :class="{ on: showWords }" />
            </button>
          </div>
        </div>
        <div>
          <h2>播放</h2>
          <div class="group">
            <button
              class="pref"
              @click="
                p.tones = !p.tones;
                p.chime();
              "
            >
              操作提示音
              <span class="switch" :class="{ on: p.tones }" />
            </button>
            <button class="pref" @click="openDialog('timer')">
              定时暂停
              <span>{{ timer }}</span>
            </button>
            <div class="pref">
              播放速度
              <select aria-label="播放速度" v-model.number="p.speed">
                <option v-for="n in [0.75, 1, 1.25, 1.5, 2]" :value="n">
                  {{ n }} ×
                </option>
              </select>
            </div>
          </div>
          <h2>个人资料</h2>
          <div class="group">
            <button class="pref" @click="openDialog('profile')">
              昵称
              <span>{{ user }}</span>
            </button>
            <button class="pref" @click="$router.push('/library/local')">
              本地音乐
              <svg-icon icon-class="chevron-right" :size="18" />
            </button>
          </div>
        </div>
      </div>
      <div v-else-if="tab === 'sound'" class="eq">
        <div class="heading">
          <h2>均衡器</h2>
          <button class="option" @click="p.gains = [...presets.原声]">
            重置
          </button>
        </div>
        <div class="tabs">
          <button
            v-for="(values, key) in presets"
            :class="{ selected: key === named }"
            @click="p.gains = [...values]"
          >
            {{ key }}
          </button>
        </div>
        <div class="group bars-panel">
          <label v-for="(hz, i) in bands">
            {{ p.gains[i] > 0 ? '+' : '' }}{{ p.gains[i] }}
            <input
              type="range"
              min="-12"
              max="12"
              step="1"
              v-model.number="p.gains[i]"
              :aria-label="hz + ' Hz'"
              @dblclick="p.gains[i] = 0"
            />
            <small>{{ hz >= 1000 ? hz / 1000 + 'k' : hz }}</small>
          </label>
        </div>
        <p>{{ named }} · 频率 Hz · 增益 dB</p>
      </div>
      <div v-else-if="tab === 'shortcuts'">
        <h2>快捷键</h2>
        <div class="group">
          <div class="pref" v-for="[label, keys] in shortcuts">
            {{ label }}
            <kbd>{{ keys }}</kbd>
          </div>
        </div>
      </div>
      <div v-else class="about">
        <img src="../logo.svg?inline" alt="Luma Music" />
        <h2>Luma Music 0.2.0</h2>
        <p>聚合音乐播放器 · Windows 与网页预览版</p>
        <p>
          在线音源和排行使用内置试听数据，本地音乐保存在当前设备。支持导入音频和
          LRC 歌词。
        </p>
        <p>
          基于 qier222 / YesPlayMusic。移植 1.x 分支的 Vue
          组件，并按主分支的桌面版适配布局、图标及交互。
        </p>
        <p>
          本版修改了界面、曲库、播放和本地存储逻辑。源代码与变更说明见
          kkse7en/LumaMusic 版本 0.2.0。
        </p>
        <p>
          GPL-3.0 · YesPlayMusic 1.x © 2020–2023 qier222 (MIT) · Archivo (SIL
          OFL 1.1)
        </p>
        <details>
          <summary>开源许可</summary>
          <pre>{{ license }}</pre>
        </details>
      </div>
    </div>
  </div>
</template>
<script>
import thirdParty from '../../THIRD_PARTY.txt?raw';
import gpl from '../../LICENSE?raw';
import mit from '../../LICENSE-YesPlayMusic-1.x?raw';
import ofl from '../assets/fonts/OFL.txt?raw';
export default {
  data() {
    return { license: [mit, ofl, gpl, thirdParty].join('\n\n') };
  },
};
</script>
<style scoped>
.settings {
  display: grid;
  grid-template-columns: clamp(150px, 15vw, 230px) minmax(0, 1fr);
  gap: 40px;
  margin-top: 34px;
  max-width: 1500px;
}
.general {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}
.options button {
  justify-content: flex-start;
  width: 100%;
  border-radius: 28px;
  height: 42px;
  padding: 0 16px;
  font-size: 16px;
  gap: 10px;
  margin-bottom: 6px;
  color: var(--muted);
}
.options .selected,
.options button:hover {
  background: var(--raised);
  color: var(--ink);
}
.group {
  border-radius: 21px;
  overflow: hidden;
  margin: 14px 0 30px;
  background: var(--surface);
}
.pref {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 66px;
  border-bottom: 1px solid var(--line);
  padding: 0 20px;
  font-size: 15px;
  width: 100%;
}
.pref:last-child {
  border: 0;
}
.pref span {
  color: var(--muted);
  max-width: 62%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
button.pref:hover {
  background: var(--raised);
}
.swatches {
  display: flex;
  align-items: center;
  gap: 12px;
}
.swatches button {
  width: 24px;
  height: 24px;
  border-radius: 50%;
}
.picked {
  outline: 1px solid var(--ink);
  outline-offset: 3px;
}
.switch {
  display: block;
  background: var(--hover);
  border-radius: 18px;
  padding: 4px;
  width: 44px;
  transition: 0.2s;
}
.switch:after {
  content: '';
  display: block;
  width: 18px;
  height: 18px;
  background: var(--ink);
  box-shadow: 0 2px 5px #0003;
  border-radius: 50%;
  transition: transform 0.2s;
}
.switch.on {
  background: var(--accent);
}
.switch.on:after {
  transform: translateX(18px);
  background: var(--bg);
}
select,
kbd {
  background: var(--raised);
  border-radius: 10px;
  padding: 7px 12px;
}
.bars-panel {
  display: flex;
  justify-content: space-around;
  padding: 24px 4px;
  margin-top: 24px;
}
.bars-panel label {
  display: flex;
  flex-direction: column;
  gap: 14px;
  align-items: center;
}
.bars-panel input {
  writing-mode: vertical-rl;
  direction: rtl;
  height: clamp(170px, 28vh, 330px);
  width: 20px;
}
p {
  color: var(--muted);
  line-height: 1.8;
  margin: 14px 0;
}
.about {
  max-width: 720px;
}
.about img {
  width: 72px;
  margin-bottom: 20px;
}
pre {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
summary {
  cursor: pointer;
}
.eq {
  min-width: 0;
}
@media (max-width: 1150px) {
  .general {
    display: block;
  }
}
@media (max-width: 790px) {
  .settings {
    display: block;
  }
  .options {
    display: flex;
    overflow: auto;
    margin: 0 0 16px;
  }
  .options button {
    white-space: nowrap;
    flex-shrink: 0;
    width: auto;
    font-size: 14px;
    gap: 6px;
    padding-inline: 10px;
  }
  .swatches {
    gap: 9px;
  }
  .swatches button {
    width: 21px;
    height: 21px;
  }
  .bars-panel small {
    font-size: 10px;
  }
  .pref {
    font-size: 14px;
  }
}
</style>
