import { watch } from 'vue';
export const bands = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
export const presets = {
  原声: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  流行: [-1, 1, 3, 4, 2, 0, -1, -1, 1, 2],
  摇滚: [4, 3, 2, -1, -2, 0, 2, 3, 4, 4],
  人声: [-4, -3, -1, 1, 2, 4, 3, 2, 1, 0],
  低音增强: [6, 5, 4, 2, 1, 0, 0, 0, 0, 0],
  古典: [3, 2, 1, 0, 0, -1, -1, 1, 2, 3],
};
export function soundEngine(media, gains, tones, volume, muted) {
  let ctx, filters, preAmp;
  function update() {
    if (!filters) return;
    const now = ctx.currentTime;
    preAmp.gain.setTargetAtTime(
      10 ** (-Math.max(0, ...gains.value) / 20),
      now,
      0.025,
    );
    filters.forEach((filter, i) =>
      filter.gain.setTargetAtTime(gains.value[i], now, 0.025),
    );
  }
  function resume() {
    if (!window.AudioContext) return;
    if (!ctx) {
      ctx = new AudioContext();
      preAmp = ctx.createGain();
      ctx.createMediaElementSource(media).connect(preAmp);
      let previous = preAmp;
      filters = bands.map((hz, i) => {
        const f = ctx.createBiquadFilter();
        f.type = i === 0 ? 'lowshelf' : i === 9 ? 'highshelf' : 'peaking';
        f.frequency.value = hz;
        f.Q.value = 1.2;
        previous.connect(f);
        previous = f;
        return f;
      });
      previous.connect(ctx.destination);
      update();
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  watch(gains, update, { deep: true });
  function chime(success = true) {
    if (!tones.value || muted.value || !volume.value) return;
    resume();
    if (!ctx) return;
    const frequencies = success ? [660, 990] : [660, 495];
    frequencies.forEach((frequency, i) => {
      const osc = ctx.createOscillator(),
        amp = ctx.createGain(),
        t = ctx.currentTime + i * 0.05;
      osc.frequency.value = frequency;
      amp.gain.setValueAtTime(0.0001, t);
      amp.gain.exponentialRampToValueAtTime(0.038 * volume.value, t + 0.012);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      osc.connect(amp).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.19);
    });
  }
  return { resume, chime };
}
