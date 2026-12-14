// Synthesised battle sounds — no audio files, no network, created on the
// first click because desktop browsers demand a gesture.

export function createAudio() {
  let ctx = null;
  let master = null;

  function unlock() {
    if (ctx) return ctx;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.2;
    master.connect(ctx.destination);
    return ctx;
  }

  function blip(freq, start, length, type = 'triangle', gain = 0.6) {
    const c = unlock();
    if (!c) return;
    const osc = c.createOscillator();
    const env = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime + start);
    env.gain.setValueAtTime(0.0001, c.currentTime + start);
    env.gain.linearRampToValueAtTime(gain, c.currentTime + start + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + length);
    osc.connect(env);
    env.connect(master);
    osc.start(c.currentTime + start);
    osc.stop(c.currentTime + start + length + 0.02);
  }

  return {
    unlock,
    start: () => {
      blip(392, 0, 0.14);
      blip(587, 0.1, 0.2);
    },
    select: () => blip(660, 0, 0.07, 'sine', 0.35),
    turn: () => blip(294, 0, 0.12, 'sine', 0.3),
  };
}
