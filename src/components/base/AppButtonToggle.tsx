"use client";

import useMergedState from "rc-util/lib/hooks/useMergedState";
import { ReactNode, useCallback, useMemo } from "react";
import AppButton, { AppButtonProps } from "src/components/base/AppButton";

export interface AppButtonToggleState {
  value: string;
  label: ReactNode;
}

export interface AppButtonToggleProps extends AppButtonProps {
  state?: string;
  states: AppButtonToggleState[];
  onStateChange?: (state: string) => void;
}

const AppButtonToggle = ({
  state,
  states,
  onStateChange,
  ...props
}: AppButtonToggleProps) => {
  const [mergedState, setMergedState] = useMergedState(
    () => state || states[0]?.value,
    {
      value: state,
      defaultValue: state,
      onChange: onStateChange,
    }
  );

  const currentStateIndex = useMemo(() => {
    return states.findIndex((state) => state.value === mergedState);
  }, [states, mergedState]);

  const currentState = useMemo(() => {
    return currentStateIndex > -1 ? states[currentStateIndex] : undefined;
  }, [currentStateIndex]);

  const changeState = useCallback(() => {
    let nextIndex = currentStateIndex;
    if (currentStateIndex === states.length - 1) {
      nextIndex = 0;
    } else {
      nextIndex++;
    }
    setMergedState(states[nextIndex].value);
  }, [currentStateIndex, states]);

  return (
    <AppButton {...props} onClick={changeState}>
      {currentState?.label}
    </AppButton>
  );
};

export default AppButtonToggle;
