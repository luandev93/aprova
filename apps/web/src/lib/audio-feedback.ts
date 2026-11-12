"use client";

import { soundEffectsEnabled } from "@/lib/sound-preference";

export type FeedbackSound = "correct" | "wrong" | "lesson-complete";

type SoundConfig = {
  src: string;
  channel: "question" | "special";
  enabled: boolean;
};

const SOUNDS: Record<FeedbackSound, SoundConfig> = {
  correct: { src: "synth:correct", channel: "question", enabled: true },
  wrong: { src: "synth:wrong", channel: "question", enabled: true },
  "lesson-complete": { src: "synth:lesson-complete", channel: "special", enabled: true },
};

let context: AudioContext | null = null;
const activeNodes: Partial<Record<SoundConfig["channel"], OscillatorNode[]>> = {};

function audioContext() {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  context ??= new Ctor();
  return context;
}

function stopNodes(channel: SoundConfig["channel"]) {
  for (const node of activeNodes[channel] ?? []) {
    try { node.stop(); } catch { /* already stopped */ }
  }
  activeNodes[channel] = [];
}

function tone(ctx: AudioContext, channel: SoundConfig["channel"], frequency: number, start: number, duration: number, gainValue: number, type: OscillatorType = "sine", endFrequency?: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  if (endFrequency) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
  activeNodes[channel] = [...(activeNodes[channel] ?? []), osc];
}

export function preloadFeedbackSounds() {
  // Synthetic Web Audio tones need no network preload.
}

export function stopFeedbackChannel(channel: SoundConfig["channel"]) {
  stopNodes(channel);
}

export function playFeedbackSound(kind: FeedbackSound) {
  if (typeof window === "undefined" || !soundEffectsEnabled()) return;
  const config = SOUNDS[kind];
  if (!config.enabled) return;
  const ctx = audioContext();
  if (!ctx) return;

  void ctx.resume().then(() => {
    stopNodes(config.channel);
    const now = ctx.currentTime + 0.005;

    if (kind === "correct") {
      tone(ctx, config.channel, 659.25, now, 0.09, 0.055, "sine");
      tone(ctx, config.channel, 783.99, now + 0.065, 0.12, 0.045, "sine");
      return;
    }

    if (kind === "wrong") {
      tone(ctx, config.channel, 185, now, 0.16, 0.035, "triangle", 125);
      return;
    }

    tone(ctx, config.channel, 523.25, now, 0.12, 0.045, "sine");
    tone(ctx, config.channel, 659.25, now + 0.085, 0.14, 0.05, "sine");
    tone(ctx, config.channel, 783.99, now + 0.17, 0.18, 0.055, "sine");
  }).catch(() => {
    // Browser audio policy/device failure must never block study navigation.
  });
}
