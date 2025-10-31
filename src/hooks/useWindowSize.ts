"use client";
import { isServer } from "@tanstack/react-query";
import { debounce } from "lodash-es";
import { useState } from "react";
import { useMount } from "src/hooks/useMount";

export function useWindowSize() {
  const [windowSize, setWindowSize] = useState<{
    width: number;
    height: number;
  }>(() => ({
    width: isServer ? 0 : window.innerWidth,
    height: isServer ? 0 : window.innerHeight,
  }));

  useMount(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }
    handleResize();

    const debouncedHandleResize = debounce(handleResize, 100);
    window.addEventListener("resize", debouncedHandleResize);

    return () => window.removeEventListener("resize", debouncedHandleResize);
  });

  return windowSize;
}
