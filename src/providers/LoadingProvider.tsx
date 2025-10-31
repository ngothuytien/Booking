"use client";

import React, { ReactNode, useCallback, useState } from "react";
import { LoadingContext } from "src/contexts/LoadingContext";
import { useMount } from "src/hooks/useMount";
import { useToggle } from "src/hooks/useToggle";

export type LoadingComponentType<T = {}> = React.ComponentType<
  {
    state: boolean;
    color?: string;
    children?: ReactNode;
  } & T
>;

export interface LoadingProviderProps {
  color?: string;
  component: LoadingComponentType;
  children?: ReactNode;
}

export function LoadingProvider({
  children,
  color,
  component: Component,
}: LoadingProviderProps) {
  const { state, on: turnOnLoading, off: turnOffLoading } = useToggle();
  const setCount = useState(0)[1];

  const startLoading = useCallback(() => {
    turnOnLoading();
    setCount((cur) => cur + 1);
  }, []);

  const stopLoading = useCallback(() => {
    setCount((cur) => {
      if (cur === 1) {
        turnOffLoading();
        return 0;
      }

      return cur > 0 ? cur - 1 : cur;
    });
  }, []);

  useMount(() => {
    setTimeout(() => {
      document.body.classList.remove("loading");
    }, 1000);
  });

  return (
    <LoadingContext.Provider value={{ startLoading, stopLoading, state }}>
      <Component state={state} color={color}>
        {children}
      </Component>
    </LoadingContext.Provider>
  );
}
