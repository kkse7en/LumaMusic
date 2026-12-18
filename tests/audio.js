// Attach a meter to the last EQ band, without changing playback or the signal path.
export function meter() {
  window.bands = [];
  const create = AudioContext.prototype.createBiquadFilter;
  AudioContext.prototype.createBiquadFilter = function () {
    const band = create.call(this);
    window.bands.push(band);
    if (window.bands.length === 10) {
      const analyser = this.createAnalyser();
      band.connect(analyser);
      const samples = new Float32Array(analyser.fftSize);
      window.peak = () => {
        analyser.getFloatTimeDomainData(samples);
        return Math.max(...samples);
      };
    }
    return band;
  };
}
