import { useEffect } from "react";
import { WALKING_ROBOT } from "../config/models";
import {
  buildLabCollision,
  disposeLabCollision,
} from "../utils/robotCollision";

export default function LabCollision({ labRef, collisionRef, margin }) {
  useEffect(() => {
    let frameId = 0;
    let disposed = false;

    const rebuild = () => {
      if (disposed || !labRef.current) return;

      disposeLabCollision(collisionRef.current);
      collisionRef.current = buildLabCollision(
        labRef.current,
        margin ?? WALKING_ROBOT.defaultBoundsMargin,
      );
    };

    frameId = requestAnimationFrame(rebuild);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      disposeLabCollision(collisionRef.current);
      collisionRef.current = null;
    };
  }, [labRef, collisionRef, margin]);

  return null;
}
