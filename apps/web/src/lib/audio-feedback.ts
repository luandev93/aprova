"use client";

import { soundEffectsEnabled } from "@/lib/sound-preference";

export type FeedbackSound = "correct" | "wrong" | "lesson-complete";

type SoundConfig = {
  src: string;
  volume: number;
  channel: "question" | "special";
  enabled: boolean;
};

const SOUNDS: Record<FeedbackSound, SoundConfig> = {
  // Keep disabled until the approved binaries are committed at these exact
  // paths. This avoids 404 requests while preserving the integration code.
  correct: { src: "/audio/feedback/correct.mp3", volume: 0.38, channel: "question", enabled: false },
  wrong: { src: "/audio/feedback/wrong.mp3", volume: 0.22, channel: "question", enabled: false },
  "lesson-complete": { src: "/audio/feedback/lesson-complete.mp3", volume: 0.42, channel: "special", enabled: false },
};

const channels: Partial<Record<SoundConfig["channel"], HTMLAudioElement>> = {};
const cache: Partial<Record<FeedbackSound, HTMLAudioElement>> = {};

function getAudio(kind: FeedbackSound) {
  if (typeof window === "undefined") return null;
  const config = SOUNDS[kind];
  if (!config.enabled) return null;
  if (cache[kind]) return cache[kind] ?? null;

  const audio = new Audio(config.src);
  audio.preload = "auto";
  audio.volume = config.volume;
  cache[kind] = audio;
  return audio;
}

export function preloadFeedbackSounds() {
  if (typeof window === "undefined") return;
  (Object.keys(SOUNDS) as FeedbackSound[]).forEach((kind) => {
    if (!SOUNDS[kind].enabled) return;
    const audio = getAudio(kind);
    audio?.load();
  });
}

export function stopFeedbackChannel(channel: SoundConfig["channel"]) {
  const current = channels[channel];
  if (!current) return;
  current.pause();
  current.currentTime = 0;
  channels[channel] = undefined;
}

export function playFeedbackSound(kind: FeedbackSound) {
  if (typeof window === "undefined" || !soundEffectsEnabled()) return;

  const config = SOUNDS[kind];
  if (!config.enabled) return;
  const audio = getAudio(kind);
  if (!audio) return;

  stopFeedbackChannel(config.channel);
  audio.currentTime = 0;
  audio.volume = config.volume;
  channels[config.channel] = audio;

  void audio.play().catch(() => {
    // Browser autoplay policy or device audio failure must never block
    // correction, navigation or completion flows.
  });
}
