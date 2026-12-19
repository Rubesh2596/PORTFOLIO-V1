import type { P } from "../shared/sim.ts";
let ctx: AudioContext,
  master: GainNode,
  air: GainNode,
  motor: GainNode,
  engine: OscillatorNode,
  noise: AudioBuffer;
let volume = Number(localStorage.getItem("coast-volume") ?? 55),
  muted = localStorage.getItem("coast-muted") === "1";
let nextStep = 0,
  ride = "",
  vertical = 0;
function level() {
  if (master)
    master.gain.setTargetAtTime(
      muted ? 0 : volume / 100,
      ctx.currentTime,
      0.015,
    );
}
function init() {
  if (!window.AudioContext) return;
  if (ctx) {
    void ctx.resume();
    return;
  }
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  level();
  noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  air = ctx.createGain();
  air.gain.value = 0;
  const wind = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter();
  wind.buffer = noise;
  wind.loop = true;
  filter.frequency.value = 620;
  wind.connect(filter).connect(air).connect(master);
  wind.start();
  motor = ctx.createGain();
  motor.gain.value = 0;
  engine = ctx.createOscillator();
  engine.type = "triangle";
  engine.frequency.setValueAtTime(60, ctx.currentTime);
  const low = ctx.createBiquadFilter();
  low.frequency.value = 290;
  engine.connect(low).connect(motor).connect(master);
  engine.start();
}
function tone(
  hz: number,
  end: number,
  duration: number,
  amp: number,
  delay = 0,
) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay,
    o = ctx.createOscillator(),
    g = ctx.createGain();
  o.frequency.setValueAtTime(hz, t);
  o.frequency.exponentialRampToValueAtTime(end, t + duration);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(amp, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + duration + 0.01);
}
export function chime(win = false) {
  (win ? [392, 494, 587, 784, 988] : [784, 1175]).forEach((n, i) =>
    tone(n, n, 0.48, 0.135, i * 0.105),
  );
}
export function begin() {
  init();
  tone(392, 587, 0.23, 0.12);
}
export function pauseSound() {
  if (!ctx) return;
  air.gain.setTargetAtTime(0, ctx.currentTime, 0.035);
  motor.gain.setTargetAtTime(0, ctx.currentTime, 0.035);
}
export function mix(p: P, speed: number) {
  if (!ctx) return;
  const t = ctx.currentTime,
    coast = Math.max(0, Math.min(1, (p.z - 120) / 85));
  air.gain.setTargetAtTime(
    0.045 +
      coast * (0.14 + 0.09 * Math.sin(t * 1.17)) +
      0.003 * Math.abs(speed),
    t,
    0.16,
  );
  motor.gain.setTargetAtTime(p.ride ? 0.16 : 0, t, 0.055);
  engine.frequency.setTargetAtTime(
    (p.ride === "Bike" ? 90 : 48) + Math.abs(speed) * 4 + 2 * Math.sin(t * 18),
    t,
    0.055,
  );
  if (p.ride !== ride) {
    tone(p.ride ? 115 : 210, p.ride ? 255 : 65, 0.29, 0.17);
    ride = p.ride;
  }
  if (!ride) {
    if (p.v > 0 && vertical <= 0) tone(210, 540, 0.25, 0.09);
    if (!p.v && vertical < 0) tone(135, 38, 0.22, 0.31);
    if (p.walk && !p.v && t > nextStep) {
      nextStep = t + (p.run ? 0.225 : 0.345);
      tone(100 + Math.random() * 28, 48, 0.115, 0.21);
      const step = ctx.createBufferSource(),
        g = ctx.createGain();
      step.buffer = noise;
      g.gain.setValueAtTime(coast > 0.3 ? 0.065 : 0.032, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.092);
      step.connect(g).connect(master);
      step.start(t, Math.random(), 0.1);
    }
  }
  vertical = p.v;
}
export function toggleSound() {
  muted = !muted;
  if (!muted && !volume) volume = 55;
  localStorage.setItem("coast-muted", muted ? "1" : "0");
  localStorage.setItem("coast-volume", String(volume));
  level();
  tone(560, 720, 0.18, 0.1);
}
export function label() {
  return muted || !volume ? "Sound off" : "Sound on";
}
export function controls(ui: HTMLElement) {
  const row = document.createElement("div");
  row.className = "sound";
  row.innerHTML =
    '<button aria-label="Toggle sound">' +
    label() +
    '</button><input aria-label="Sound volume" type="range" min="0" max="100" value="' +
    volume +
    '"><output>' +
    volume +
    "%</output>";
  ui.querySelector(".help")!.before(row);
  const btn = row.querySelector("button")!,
    slider = row.querySelector("input")!;
  function update() {
    btn.textContent = label();
    slider.value = String(volume);
    row.querySelector("output")!.textContent = volume + "%";
  }
  btn.onclick = () => {
    init();
    toggleSound();
    update();
  };
  slider.oninput = () => {
    init();
    volume = Number(slider.value);
    muted = !volume;
    level();
    localStorage.setItem("coast-volume", String(volume));
    localStorage.setItem("coast-muted", muted ? "1" : "0");
    update();
  };
  slider.onchange = () => tone(523, 523, 0.25, 0.15);
}
