import { useRef } from "react";
import { useMount } from "src/hooks/useMount";

export interface ResizableDelta {
  x: number;
  y: number;
  width: number;
  height: number;
}

export enum ResizableDirection {
  HORIZONTAL = "HORIZONTAL",
  VERTICAL = "VERTICAL",
}

export interface UseResizableOptions {
  onResize?: (delta: ResizableDelta, baseDelta: ResizableDelta) => void;
  onResizeStart?: (delta: ResizableDelta) => void;
  onResizeEnd?: (delta: ResizableDelta, baseDelta: ResizableDelta) => void;
  direction?: ResizableDirection[];
}

export default function useResizable<
  C extends HTMLElement = HTMLDivElement,
  H extends HTMLElement = HTMLDivElement
>(options?: UseResizableOptions) {
  const ref = useRef<C>();

  // Handle resize direction
  const canResizeX = useRef(false);
  const canResizeY = useRef(false);

  canResizeX.current = options?.direction
    ? options.direction.includes(ResizableDirection.HORIZONTAL)
    : true;
  canResizeY.current = options?.direction
    ? options.direction.includes(ResizableDirection.VERTICAL)
    : true;

  // Handle resize
  const handlerRef = useRef<H>();
  const isResizing = useRef(false);
  const baseDelta = useRef<ResizableDelta>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });

  const onMouseDown = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();

    isResizing.current = true;
    baseDelta.current = {
      x: event.pageX,
      y: event.pageY,
      width: ref.current?.offsetWidth ?? 0,
      height: ref.current?.offsetHeight ?? 0,
    };
    options?.onResizeStart?.(baseDelta.current);
  };

  const onMouseMove = (event: MouseEvent) => {
    if (!isResizing.current) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    const { x, y, width, height } = baseDelta.current;

    const delta: ResizableDelta = {
      x: event.pageX,
      y: event.pageY,
      width: canResizeX ? event.pageX - x + width : width,
      height: canResizeY ? event.pageY - y + height : height,
    };

    options?.onResize?.(delta, baseDelta.current);
  };

  const onMouseUp = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setTimeout(() => {
      isResizing.current = false;
    }, 100);
    const { x, y, width, height } = baseDelta.current;

    const delta: ResizableDelta = {
      x: event.pageX,
      y: event.pageY,
      width: canResizeX ? event.pageX - x + width : width,
      height: canResizeY ? event.pageY - y + height : height,
    };

    options?.onResizeEnd?.(delta, baseDelta.current);
  };

  useMount(() => {
    handlerRef.current?.addEventListener("mousedown", onMouseDown);
    document?.addEventListener("mousemove", onMouseMove);
    document?.addEventListener("mouseup", onMouseUp);

    const preventClick = (event: MouseEvent) => {
      if (isResizing.current) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
      }
    };
    setTimeout(() => {
      ref.current?.addEventListener("click", preventClick);
      handlerRef.current?.addEventListener("click", preventClick);
    }, 1000);

    return () => {
      handlerRef.current?.removeEventListener("mousedown", onMouseDown);
      document?.removeEventListener("mousemove", onMouseMove);
      document?.removeEventListener("mouseup", onMouseUp);
      ref.current?.removeEventListener("click", preventClick);
      handlerRef.current?.removeEventListener("click", preventClick);
    };
  });

  return {
    ref: (el: C | null) => {
      ref.current = el || undefined;
    },
    handlerRef: (el: H | null) => {
      handlerRef.current = el || undefined;
    },
  };
}
