<template>
  <div class="daily">
    <div class="special-playlist">
      <div class="title gradient">每日歌曲推荐</div>
      <div class="subtitle">{{ daily.length }} 首歌曲 · 每天 06:00 更新</div>
      <div class="buttons">
        <ButtonTwoTone
          class="play-button"
          :icon-class="p.context === '每日推荐' && p.playing ? 'pause' : 'play'"
          color="grey"
          @click="playDailyTracks()"
        >
          {{ p.context === '每日推荐' && p.playing ? '暂停' : '播放' }}
        </ButtonTwoTone>
      </div>
    </div>

    <TrackList :ids="daily" label="每日推荐" />
  </div>
</template>
<script setup>
import { daily, playList, p } from '../state';
function playDailyTracks() {
  playList({ name: '每日推荐', ids: daily.value });
}
</script>
<style lang="scss" scoped>
.special-playlist {
  margin-top: clamp(30px, 7vh, 90px);
  margin-bottom: 60px;
  border-radius: 1.25em;
  text-align: center;

  @keyframes letterSpacing4 {
    from {
      letter-spacing: 0px;
    }

    to {
      letter-spacing: 4px;
    }
  }

  @keyframes letterSpacing1 {
    from {
      letter-spacing: 0px;
    }

    to {
      letter-spacing: 1px;
    }
  }

  .title {
    font-size: clamp(33px, 6vw, 84px);
    line-height: 1.05;
    font-weight: 700;
    text-transform: uppercase;

    letter-spacing: 4px;
    animation-duration: 0.8s;
    animation-name: letterSpacing4;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    // background-image: linear-gradient(
    //   225deg,
    //   var(--color-primary),
    //   var(--color-primary)
    // );

    img {
      height: 78px;
      border-radius: 0.125em;
      margin-right: 24px;
    }
  }
  .subtitle {
    font-size: 18px;
    letter-spacing: 1px;
    margin: 22px 0 32px 0;
    animation-duration: 0.8s;
    animation-name: letterSpacing1;
    text-transform: uppercase;
    color: var(--color-text);
  }
  .buttons {
    margin-top: 32px;
    display: flex;
    justify-content: center;
    button {
      margin-right: 16px;
    }
  }
}

.gradient {
  background: linear-gradient(to left, #dd2476, #ff512f);
}
</style>
