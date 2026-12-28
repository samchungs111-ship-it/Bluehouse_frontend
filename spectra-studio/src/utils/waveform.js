/**
 * Downsample an AudioBuffer into `bucketCount` min/max peak pairs so the
 * static overview waveform can be drawn instantly without re-walking the
 * full sample array on every paint.
 */
export function computePeaks(audioBuffer, bucketCount) {
  const channels = audioBuffer.numberOfChannels;
  const length = audioBuffer.length;
  const samplesPerBucket = Math.max(1, Math.floor(length / bucketCount));
  const peaks = new Float32Array(bucketCount * 2); // [min, max, min, max, ...]

  // Mix channels down as we scan (cheaper than allocating a merged array).
  const data = [];
  for (let c = 0; c < channels; c += 1) data.push(audioBuffer.getChannelData(c));

  for (let b = 0; b < bucketCount; b += 1) {
    const start = b * samplesPerBucket;
    const end = Math.min(length, start + samplesPerBucket);
    let min = 1.0;
    let max = -1.0;
    for (let i = start; i < end; i += 1) {
      let sum = 0;
      for (let c = 0; c < channels; c += 1) sum += data[c][i];
      const v = sum / channels;
      if (v < min) min = v;
      if (v > max) max = v;
    }
    if (end <= start) {
      min = 0;
      max = 0;
    }
    peaks[b * 2] = min;
    peaks[b * 2 + 1] = max;
  }
  return peaks;
}

/** Colors sampled evenly across the 5-band spectrum gradient. */
const SPECTRUM_STOPS = [
  { stop: 0, color: [255, 84, 112] }, // red
  { stop: 0.34, color: [155, 107, 255] }, // purple
  { stop: 0.62, color: [76, 141, 255] }, // blue
  { stop: 1, color: [46, 212, 160] }, // green
];

function colorAt(t) {
  for (let i = 0; i < SPECTRUM_STOPS.length - 1; i += 1) {
    const a = SPECTRUM_STOPS[i];
    const b = SPECTRUM_STOPS[i + 1];
    if (t >= a.stop && t <= b.stop) {
      const localT = (t - a.stop) / (b.stop - a.stop || 1);
      const r = Math.round(a.color[0] + (b.color[0] - a.color[0]) * localT);
      const g = Math.round(a.color[1] + (b.color[1] - a.color[1]) * localT);
      const bl = Math.round(a.color[2] + (b.color[2] - a.color[2]) * localT);
      return `rgb(${r}, ${g}, ${bl})`;
    }
  }
  return 'rgb(76, 141, 255)';
}

/**
 * Draw the static overview waveform. Played portion (0..progress) is
 * rendered as a full 5-color spectrum gradient; the remainder is a quiet
 * neutral grey, so the gradient itself communicates playback position.
 */
export function drawWaveform(ctx, peaks, width, height, progress, greyColor) {
  ctx.clearRect(0, 0, width, height);
  const bucketCount = peaks.length / 2;
  const barWidth = width / bucketCount;
  const midY = height / 2;
  const progressX = progress * width;

  for (let b = 0; b < bucketCount; b += 1) {
    const min = peaks[b * 2];
    const max = peaks[b * 2 + 1];
    const x = b * barWidth;
    const barH = Math.max(1.5, (max - min) * midY);
    const y = midY - (max * midY);

    const played = x <= progressX;
    ctx.fillStyle = played ? colorAt(b / bucketCount) : greyColor;
    ctx.globalAlpha = played ? 1 : 0.85;
    const w = Math.max(1, barWidth - 1);
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, barH, 2);
    } else {
      ctx.rect(x, y, w, barH);
    }
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Draw a live frequency-bar visualizer from AnalyserNode byte data. */
export function drawFrequencyBars(ctx, freqData, width, height) {
  ctx.clearRect(0, 0, width, height);
  const barCount = 64;
  const step = Math.floor(freqData.length / barCount);
  const barWidth = width / barCount;

  for (let i = 0; i < barCount; i += 1) {
    let sum = 0;
    for (let j = 0; j < step; j += 1) sum += freqData[i * step + j];
    const avg = sum / step / 255; // 0..1
    const barH = Math.max(2, avg * height);
    const x = i * barWidth;
    const y = height - barH;
    ctx.fillStyle = colorAt(i / barCount);
    ctx.beginPath();
    const w = Math.max(1, barWidth - 3);
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, barH, 2);
    } else {
      ctx.rect(x, y, w, barH);
    }
    ctx.fill();
  }
}

export { colorAt };
