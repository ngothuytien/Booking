"use client";

import { Switch, SwitchProps } from "antd";
import { SwitchChangeEventHandler } from "antd/lib/switch";
import { useMergedState } from "rc-util";
import { startTransition } from "react";

export interface AppSwitchProps extends SwitchProps {}

export default function AppSwitch({
  checked: inputChecked,
  defaultChecked,
  onChange,
  ...props
}: AppSwitchProps) {
  const [checked, setChecked] = useMergedState(() => false, {
    defaultValue: defaultChecked,
    value: inputChecked,
  });

  const handleCheckedChange: SwitchChangeEventHandler = (newChecked, event) => {
    startTransition(() => {
      setChecked(newChecked);
      onChange?.(newChecked, event);
    });
  };

  return <Switch {...props} checked={checked} onChange={handleCheckedChange} />;
}
