let ctx: AudioContext | undefined,
  bus: DynamicsCompressorNode,
  enabled = false,
  voices = 0;
export function toggle() {
  if (!window.AudioContext) return false;
  if (!ctx) {
    ctx = new AudioContext();
    bus = ctx.createDynamicsCompressor();
    bus.connect(ctx.destination);
  }
  enabled = !enabled;
  if (enabled) {
    void ctx.resume();
    sound("save");
  } else void ctx.suspend();
  return enabled;
}
const notes = {
  menu: 640,
  tick: 890,
  save: 520,
  slash: 280,
  crit: 155,
  hurt: 112,
  dash: 400,
  jump: 340,
  burst: 760,
  warning: 195,
  open: 460,
  close: 390,
};
export function sound(id: keyof typeof notes) {
  if (!ctx || !enabled || document.hidden || voices >= 10) return;
  const c = ctx,
    f = notes[id],
    length = id === "tick" ? 0.028 : id === "menu" ? 0.075 : 0.19;
  const t = c.currentTime,
    g = c.createGain();
  g.connect(bus);
  g.gain.setValueAtTime(id === "tick" ? 0.015 : 0.065, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  const o = c.createOscillator();
  o.type = id === "save" || id === "tick" ? "triangle" : "square";
  o.frequency.value = f + Math.random() * 5;
  o.frequency.exponentialRampToValueAtTime(
    f * (["jump", "open", "save"].includes(id) ? 2 : 0.52),
    t + length,
  );
  o.connect(g);
  voices++;
  o.onended = () => {
    voices--;
    g.disconnect();
  };
  o.start();
  o.stop(t + length);
  if (["slash", "dash", "crit", "burst"].includes(id)) {
    const n = c.createBufferSource(),
      b = c.createBuffer(1, Math.floor(c.sampleRate * length), c.sampleRate),
      data = b.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = f * 6;
    n.buffer = b;
    n.connect(filter).connect(g);
    n.start();
  }
  if (id === "save") {
    setTimeout(() => sound("open"), 90);
    setTimeout(() => sound("tick"), 180);
  }
}
