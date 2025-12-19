import { VisualContext } from "../types";
import { config } from "../config";

export async function getVisualContext(): Promise<VisualContext | null> {
  if (!config.enableVisual) {
    return null;
  }
  // Stub for future multimodal support.
  return {
    scene_type: null,
    sexual_risk: null,
    on_camera: null,
    target_is_streamer: null,
    notes: null,
  };
}
