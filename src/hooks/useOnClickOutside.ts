import { RefObject, useEffect, useRef } from "react";

type Event = MouseEvent | TouchEvent;

export default function useOnClickOutside(
  handler: (event: Event) => void
): [RefObject<HTMLElement | null>, (el: HTMLElement | null) => void] {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const listener = (event: Event) => {
      const el = ref?.current;
      if (!el || el.contains((event?.target as Node) || null)) {
        return;
      }

      handler(event); // Call the handler only if the click is outside of the element passed.
    };

    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);

    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, handler]); // Reload only if ref or handler changes

  return [
    ref,
    (element: HTMLElement | null) => {
      ref.current = element;
    },
  ];
}
