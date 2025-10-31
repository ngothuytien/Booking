import { RefObject, useCallback, useEffect } from "react";

type OnSwipeCB = () => void;

export interface UseOnSwipeProps {
  target: HTMLElement | RefObject<HTMLElement | undefined | null>;
  left?: OnSwipeCB;
  right?: OnSwipeCB;
  down?: OnSwipeCB;
  up?: OnSwipeCB;
  threshold?: number;
  allowedTime?: number;
}

export default function useOnSwipe({
  target,
  left,
  right,
  down,
  up,
  threshold = 100,
  allowedTime = 1000,
}: UseOnSwipeProps) {
  const handleHorizontalSwipe = useCallback(
    (horizontalDistance: number) => {
      if (horizontalDistance > 0) {
        right?.();
      } else {
        left?.();
      }
    },
    [left, right]
  );

  const handleVerticalSwipe = useCallback(
    (verticalDistance: number) => {
      if (verticalDistance > 0) {
        down?.();
      } else {
        up?.();
      }
    },
    [down, up]
  );

  useEffect(() => {
    const nodeTarget = target instanceof HTMLElement ? target : target.current;
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let elapsedTime = 0;

    if (!nodeTarget) {
      return;
    }

    function touchStart(e: TouchEvent) {
      const touchObj = e.changedTouches[0];
      startX = touchObj.pageX;
      startY = touchObj.pageY;
      startTime = new Date().getTime();
    }

    function touchMove(e: TouchEvent) {
      e.preventDefault();
    }

    function touchEnd(e: TouchEvent) {
      const touchObj = e.changedTouches[0];
      elapsedTime = new Date().getTime() - startTime;
      const horizontalDistance = touchObj.pageX - startX;
      const verticalDistance = touchObj.pageY - startY;

      if (
        elapsedTime > allowedTime ||
        (Math.abs(horizontalDistance) <= threshold &&
          Math.abs(verticalDistance) <= threshold)
      ) {
        return;
      }

      e.preventDefault();

      if (Math.abs(horizontalDistance) > Math.abs(verticalDistance)) {
        handleHorizontalSwipe(horizontalDistance);
      } else {
        handleVerticalSwipe(verticalDistance);
      }

      startX = 0;
      startY = 0;
    }

    nodeTarget.addEventListener("touchstart", touchStart, false);
    nodeTarget.addEventListener("touchmove", touchMove, false);
    nodeTarget.addEventListener("touchend", touchEnd, false);

    return () => {
      nodeTarget.removeEventListener("touchstart", touchStart);
      nodeTarget.removeEventListener("touchmove", touchMove);
      nodeTarget.removeEventListener("touchend", touchEnd);
    };
  }, [handleHorizontalSwipe, handleVerticalSwipe, target]);
}
