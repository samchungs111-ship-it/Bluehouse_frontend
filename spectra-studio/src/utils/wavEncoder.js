/**
 * Encode an AudioBuffer to a 16-bit PCM WAV Blob. Used by the slice/trim
 * feature so an extracted selection can be saved and reloaded like any
 * other track, without needing an external encoding library.
 */
export function audioBufferToWav(audioBuffer) {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const numFrames = audioBuffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bytesPerSample * 8, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels = [];
  for (let c = 0; c < numChannels; c += 1) channels.push(audioBuffer.getChannelData(c));

  let offset = 44;
  for (let i = 0; i < numFrames; i += 1) {
    for (let c = 0; c < numChannels; c += 1) {
      const sample = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

/** Return a new AudioBuffer containing only the [start, end] second range. */
export function sliceAudioBuffer(audioCtx, audioBuffer, start, end) {
  const sampleRate = audioBuffer.sampleRate;
  const startSample = Math.floor(start * sampleRate);
  const endSample = Math.min(audioBuffer.length, Math.floor(end * sampleRate));
  const frameCount = Math.max(1, endSample - startSample);
  const out = audioCtx.createBuffer(audioBuffer.numberOfChannels, frameCount, sampleRate);
  for (let c = 0; c < audioBuffer.numberOfChannels; c += 1) {
    const source = audioBuffer.getChannelData(c);
    const target = out.getChannelData(c);
    target.set(source.subarray(startSample, startSample + frameCount));
  }
  return out;
}
