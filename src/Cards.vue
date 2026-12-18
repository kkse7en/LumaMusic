<script setup>
import { inject } from 'vue';
import { Headphones, Play } from '@lucide/vue';
import Art from './Art.vue';
defineProps({ items: Array, single: Boolean });
const { play } = inject('player');
const go = inject('go');
</script>
<template>
  <div class="cards" :class="{ single }">
    <div v-for="item in items" :key="item.art" class="card">
      <button @click="go('list', item.art)" class="card-open">
        <span class="cover">
          <Art :art="item.art" />
          <span class="count">
            <Headphones :size="13" />
            {{ item.count }}
          </span>
        </span>
        <b>{{ item.name }}</b>
        <small>{{ item.desc }}</small>
      </button>
      <span class="quick">
        <button
          class="white-circle"
          :title="'播放' + item.name"
          @click="play(item.ids[0], item.ids)"
        >
          <Play fill="currentColor" :size="18" />
        </button>
      </span>
    </div>
  </div>
</template>
