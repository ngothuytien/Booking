import { RefObject, useEffect, useState } from "react";
import { useDebounceFn } from "src/hooks/useDebounceFn";

export interface ElementSize {
  width: number;
  height: number;
}

function getElementSize(el: HTMLElement) {
  return {
    width: el.clientWidth,
    height: el.clientHeight,
  };
}

export function useElementSize(
  el: HTMLElement | RefObject<HTMLElement | null | undefined>
): ElementSize {
  function getElementSizeInner() {
    if (typeof window === "undefined") {
      return {
        width: 0,
        height: 0,
      };
    }

    if (el instanceof HTMLElement) {
      return getElementSize(el);
    }

    return el.current ? getElementSize(el.current) : { width: 0, height: 0 };
  }

  const [size, setSize] = useState<ElementSize>(getElementSizeInner());

  const debounceUpdateWindowSize = useDebounceFn(
    () => {
      setSize(getElementSizeInner());
    },
    { wait: 100 }
  );

  useEffect(() => {
    const elInner = el instanceof HTMLElement ? el : el.current;
    if (!elInner) {
      return;
    }
    const observer = new ResizeObserver(debounceUpdateWindowSize.run);
    observer.observe(elInner);

    return () => {
      observer.disconnect();
    };
  }, [el]);

  return size;
}
