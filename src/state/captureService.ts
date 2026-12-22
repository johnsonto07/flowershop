// Bridge between the DOM UI and the WebGL canvas for preview captures.
// The Stage registers a renderer function; scenes register where the
// bouquet is so the capture camera can frame it.

import type { Vec3 } from '../core/types';

export interface CaptureRequest {
  /** World-space camera position and look target. */
  position: Vec3;
  target: Vec3;
  fov: number;
  size?: number;
}

type Renderer = (req: CaptureRequest) => string | undefined;

let renderer: Renderer | null = null;
let framing: (() => CaptureRequest) | null = null;

export const captureService = {
  registerRenderer(fn: Renderer | null) {
    renderer = fn;
  },
  /** Returns an unregister function that only clears its own framing. */
  registerFraming(fn: () => CaptureRequest): () => void {
    framing = fn;
    return () => {
      if (framing === fn) framing = null;
    };
  },
  /** JPEG data URL of the currently framed bouquet, or undefined if nothing is framed. */
  capture(): string | undefined {
    if (!renderer || !framing) return undefined;
    try {
      return renderer(framing());
    } catch (e) {
      console.warn('Preview capture failed', e);
      return undefined;
    }
  },
};
