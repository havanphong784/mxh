import { useSoundStore } from "../stores/sound.store";

export type SoundEffect =
  | "like"
  | "unlike"
  | "repost"
  | "bookmark"
  | "comment"
  | "post"
  | "message-send"
  | "message-receive"
  | "follow";

type ToneSpec = {
  type: OscillatorType;
  from: number;
  to: number;
  start: number;
  duration: number;
  gain: number;
};

const RECIPES: Record<SoundEffect, ToneSpec[]> = {
  like: [
    { type: "sine", from: 523.25, to: 659.25, start: 0, duration: 0.11, gain: 0.085 },
    { type: "triangle", from: 783.99, to: 1046.5, start: 0.045, duration: 0.16, gain: 0.055 },
  ],
  unlike: [{ type: "sine", from: 329.63, to: 261.63, start: 0, duration: 0.09, gain: 0.045 }],
  repost: [
    { type: "triangle", from: 659.25, to: 739.99, start: 0, duration: 0.085, gain: 0.06 },
    { type: "sine", from: 880, to: 987.77, start: 0.06, duration: 0.13, gain: 0.065 },
  ],
  bookmark: [
    { type: "sine", from: 392, to: 523.25, start: 0, duration: 0.1, gain: 0.07 },
    { type: "triangle", from: 587.33, to: 587.33, start: 0.04, duration: 0.09, gain: 0.035 },
  ],
  comment: [
    { type: "sine", from: 587.33, to: 587.33, start: 0, duration: 0.1, gain: 0.065 },
    { type: "sine", from: 880, to: 932.33, start: 0.065, duration: 0.16, gain: 0.06 },
  ],
  post: [
    { type: "sine", from: 523.25, to: 523.25, start: 0, duration: 0.22, gain: 0.06 },
    { type: "sine", from: 659.25, to: 659.25, start: 0.05, duration: 0.22, gain: 0.055 },
    { type: "triangle", from: 987.77, to: 1046.5, start: 0.1, duration: 0.24, gain: 0.04 },
  ],
  "message-send": [
    { type: "sine", from: 380, to: 740, start: 0, duration: 0.11, gain: 0.075 },
    { type: "triangle", from: 760, to: 960, start: 0.03, duration: 0.09, gain: 0.03 },
  ],
  "message-receive": [
    { type: "sine", from: 880, to: 880, start: 0, duration: 0.16, gain: 0.05 },
    { type: "sine", from: 1318.5, to: 1318.5, start: 0.06, duration: 0.22, gain: 0.035 },
  ],
  follow: [
    { type: "sine", from: 440, to: 523.25, start: 0, duration: 0.1, gain: 0.065 },
    { type: "sine", from: 659.25, to: 783.99, start: 0.07, duration: 0.16, gain: 0.06 },
  ],
};

let sharedContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!ctor) return null;
  if (!sharedContext || sharedContext.state === "closed") {
    sharedContext = new ctor();
  }
  return sharedContext;
}

export function playSound(kind: SoundEffect): void {
  if (typeof window === "undefined") return;
  if (!useSoundStore.getState().isEnabled) return;
  try {
    const context = getAudioContext();
    if (!context) return;
    if (context.state === "suspended") {
      void context.resume().catch(() => {});
    }
    const baseTime = context.currentTime + 0.005;
    for (const tone of RECIPES[kind]) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = tone.type;
      const start = baseTime + tone.start;
      const end = start + tone.duration;
      oscillator.frequency.setValueAtTime(tone.from, start);
      if (tone.to !== tone.from) {
        oscillator.frequency.exponentialRampToValueAtTime(tone.to, end);
      }
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(tone.gain, start + Math.min(0.018, tone.duration * 0.22));
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(end + 0.02);
    }
  } catch {
    // Audio feedback is best effort and must never interrupt user actions.
  }
}

export type BurstKind = "like" | "repost" | "bookmark";

const BURST_ANGLES = [0, 52, 118, 178, 240, 302];

export function spawnActionBurst(anchor: HTMLElement | null, kind: BurstKind): void {
  if (typeof window === "undefined" || !anchor) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const rect = anchor.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return;

  const layer = document.createElement("span");
  layer.className = `fx-burst fx-burst-${kind}`;
  layer.setAttribute("aria-hidden", "true");
  layer.style.left = `${rect.left + rect.width / 2}px`;
  layer.style.top = `${rect.top + rect.height / 2}px`;

  const ring = document.createElement("span");
  ring.className = "fx-burst-ring";
  layer.appendChild(ring);

  const count = kind === "like" ? BURST_ANGLES.length : 4;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement("span");
    dot.className = "fx-burst-dot";
    const angleDeg = kind === "like" ? BURST_ANGLES[i] : i * 90 + 45;
    const rad = (angleDeg * Math.PI) / 180;
    const dist = kind === "like" ? (i % 2 === 0 ? 28 : 22) : 20;
    dot.style.setProperty("--fx-dx", `${Math.cos(rad) * dist}px`);
    dot.style.setProperty("--fx-dy", `${Math.sin(rad) * dist - (kind === "like" ? 5 : 2)}px`);
    dot.style.setProperty("--fx-scale", i % 2 === 0 ? "1.1" : "0.78");
    layer.appendChild(dot);
  }

  document.body.appendChild(layer);
  window.setTimeout(() => layer.remove(), 620);
}
