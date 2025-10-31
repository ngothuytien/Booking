"use client";

import { Spin, SpinProps } from "antd";

export interface AppSpinProps extends SpinProps {}

export default function AppSpin(props: AppSpinProps) {
  return <Spin {...props} />;
}
