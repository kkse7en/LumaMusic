<template>
  <div v-if="artist" class="artist-page">
    <div class="artist-info">
      <div class="head">
        <Art :art="artist.art" />
      </div>
      <div>
        <div class="name">{{ artist.name }}</div>
        <div class="artist">艺人</div>
        <div class="statistics">
          <a @click="scrollTo('popularTracks')">
            {{ artist.ids.length }} 首歌曲
          </a>
          ·
          <a @click="scrollTo('seeMore', 'start')">
            {{ releases.length }} 张专辑
          </a>
        </div>
        <div class="buttons">
          <ButtonTwoTone
            :icon-class="
              p.context === artist.name && p.playing ? 'pause' : 'play'
            "
            @click="playList(artist)"
          >
            {{ p.context === artist.name && p.playing ? '暂停' : '播放' }}
          </ButtonTwoTone>
          <ButtonTwoTone color="grey" @click="saveItem(artist)">
            <span v-if="hasSaved(artist)">已关注</span>
            <span v-else>关注</span>
          </ButtonTwoTone>
        </div>
      </div>
    </div>
    <div id="popularTracks">
      <h2>热门歌曲</h2>
      <TrackList :ids="artist.ids" :label="artist.name" />
    </div>
    <CoverRow id="seeMore" title="专辑与单曲" :items="releases" subtitle />
    <CoverRow
      title="相似艺人"
      :items="artists.filter((a) => a.id !== artist.id)"
      shelf
    />
  </div>
  <div v-else class="empty">艺人不存在</div>
</template>
<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { artists, albums } from '../catalog';
import { p, hasSaved, saveItem, playList } from '../state';
const id = Number(useRoute().params.id);
const artist = computed(() => artists.find((a) => a.id === id));
const releases = computed(() =>
  albums.filter((a) => a.artistId === artist.value.id),
);
function scrollTo(id) {
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
</script>
<style lang="scss" scoped>
.artist-page {
  padding-top: 22px;
}

.artist-info {
  display: flex;
  align-items: center;
  margin-bottom: 26px;
  color: var(--color-text);
  .art {
    height: 248px;
    width: 248px;
    border-radius: 50%;
    margin-right: 56px;
    box-shadow: rgba(0, 0, 0, 0.2) 0px 12px 16px -8px;
  }
  .name {
    font-family: var(--wide);
    font-size: clamp(25px, 4vw, 56px);
    font-weight: 700;
  }

  .artist {
    font-size: 18px;
    opacity: 0.88;
    margin-top: 24px;
  }

  .statistics {
    font-size: 14px;
    opacity: 0.68;
    margin-top: 2px;
  }

  .buttons {
    margin-top: 26px;
    display: flex;
    .shuffle {
      padding: 8px 11px;
      .svg-icon {
        margin: 0;
      }
    }
  }
}

#popularTracks {
  margin-top: 48px;
}
h2 {
  margin-bottom: 16px;
}
@media (max-width: 700px) {
  .artist-info {
    display: block;
  }
  .artist-info .art {
    width: 145px;
    height: 145px;
    margin: 0 0 20px;
  }
  .artist-info .artist {
    margin-top: 14px;
  }
}
</style>
