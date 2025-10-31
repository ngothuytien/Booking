import { useCallback, useState } from "react";
import { useMount } from "src/hooks/useMount";

export default function useScroll() {
  const [state, setState] = useState({ x: 0, y: 0 });
  const updateState = useCallback((event: Event) => {
    setState({
      x: window.scrollX,
      y: window.scrollY,
    });
  }, []);

  useMount(() => {
    window.addEventListener("scroll", updateState);

    return () => {
      window.removeEventListener("scroll", updateState);
    };
  });

  return state;
}
