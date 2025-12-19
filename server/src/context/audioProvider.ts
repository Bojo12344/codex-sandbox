import { AudioContext } from "../types";
import { config } from "../config";

export async function getAudioContext(): Promise<AudioContext | null> {
  if (!config.enableAudio) {
    return null;
  }
  // Stub for future audio awareness support.
  return {
    transcript: null,
    cue_chill: null,
    cue_stop: null,
  };
}
