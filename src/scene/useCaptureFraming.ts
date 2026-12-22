import { useEffect } from 'react';
import { captureService } from '../state/captureService';
import type { Vec3 } from '../core/types';

/** Tells the capture service where the bouquet in this scene is. */
export function useCaptureFraming(anchor: Vec3, framing: { offset: Vec3; lookOffset: Vec3; fov: number }, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const fn = () => ({
      position: [anchor[0] + framing.offset[0], anchor[1] + framing.offset[1], anchor[2] + framing.offset[2]] as Vec3,
      target: [anchor[0] + framing.lookOffset[0], anchor[1] + framing.lookOffset[1], anchor[2] + framing.lookOffset[2]] as Vec3,
      fov: framing.fov,
    });
    return captureService.registerFraming(fn);
  }, [anchor, framing, enabled]);
}
