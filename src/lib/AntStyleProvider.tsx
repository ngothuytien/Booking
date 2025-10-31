"use client";

import { StyleProvider, createCache, extractStyle } from "@ant-design/cssinjs";
import { useServerInsertedHTML } from "next/navigation";
import { ReactNode, useId, useRef } from "react";
import { useConst } from "src/hooks/useConst";
import { useMount } from "src/hooks/useMount";

interface AntStyleProviderProps {
  children?: ReactNode;
}

const AntStyleProvider = ({ children }: AntStyleProviderProps) => {
  const cache = useConst(() => createCache());
  const styleId = "_" + useId();
  const insertedRef = useRef(false);

  useServerInsertedHTML(() => {
    if (insertedRef.current) {
      return;
    }

    insertedRef.current = true;

    const styles = extractStyle(cache, true);
    return <style id={styleId}>{styles}</style>;
  });

  useMount(() => {
    const styleTag = document.getElementById(styleId) as HTMLStyleElement;
    if (styleTag) {
      styleTag.disabled = true;
      styleTag?.remove();
    }
  });

  return (
    <StyleProvider hashPriority="low" cache={cache}>
      {children}
    </StyleProvider>
  );
};

export default AntStyleProvider;
