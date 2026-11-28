// Small Web Audio cues. Nothing is fetched; the tones are scheduled on a local context.

const STAGE_STEP = { yard: 196, barn: 220, kitchen: 247 };

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let timer = 0;
  let step = 0;
  let stage = 'yard';

  function ensure() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = 0.2;
    master.connect(ctx.destination);
    return ctx;
  }

  function tone(freq, dur, type, gain, delay) {
    if (!ctx || muted) return;
    const start = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, start);
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(amp);
    amp.connect(master);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  function noise(dur, gain, freq) {
    if (!ctx || muted) return;
    const length = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    src.connect(filter);
    filter.connect(amp);
    amp.connect(master);
    src.start();
  }

  const bank = {
    jump: () => tone(420, 0.12, 'square', 0.08),
    flap: () => { tone(620, 0.08, 'square', 0.05); noise(0.09, 0.04, 900); },
    slide: () => noise(0.14, 0.06, 400),
    duck: () => tone(240, 0.1, 'triangle', 0.06),
    corn: () => tone(660, 0.09, 'square', 0.07),
    berry: () => { tone(520, 0.08, 'square', 0.06); tone(780, 0.1, 'square', 0.05, 0.06); },
    hit: () => { tone(110, 0.2, 'sawtooth', 0.08); noise(0.16, 0.08, 200); },
    knife: () => noise(0.12, 0.05, 1800),
    oven: () => tone(70, 0.25, 'sawtooth', 0.06),
    near: () => tone(880, 0.06, 'square', 0.04),
    spot: () => tone(160, 0.22, 'square', 0.07),
    hide: () => { tone(330, 0.1, 'triangle', 0.06); tone(494, 0.14, 'triangle', 0.05, 0.08); },
    stage: () => tone(392, 0.16, 'triangle', 0.06),
    start: () => tone(523, 0.12, 'triangle', 0.06),
    caught: () => { tone(220, 0.2, 'sawtooth', 0.07); tone(146, 0.4, 'sawtooth', 0.07, 0.12); },
    escape: () => {
      tone(392, 0.12, 'triangle', 0.07);
      tone(523, 0.12, 'triangle', 0.07, 0.1);
      tone(659, 0.2, 'triangle', 0.07, 0.2);
    },
  };

  function tickMusic() {
    if (!ctx || muted) return;
    const root = STAGE_STEP[stage] || 196;
    const scale = [0, 3, 5, 7, 10];
    const semis = scale[step % scale.length];
    const freq = root * (2 ** (semis / 12));
    tone(freq, 0.18, 'triangle', step % 4 === 0 ? 0.05 : 0.03);
    if (step % 4 === 0) tone(root / 2, 0.22, 'sine', 0.04);
    step += 1;
  }

  return {
    unlock() {
      const audio = ensure();
      if (audio.state === 'suspended') audio.resume();
      if (!timer) timer = window.setInterval(tickMusic, 280);
    },
    setMuted(next) {
      muted = next;
      if (master) master.gain.value = next ? 0 : 0.2;
    },
    toggle() {
      this.setMuted(!muted);
      return muted;
    },
    muted() {
      return muted;
    },
    setStage(next) {
      stage = next;
    },
    play(name) {
      const fn = bank[name];
      if (fn) fn();
    },
  };
}
