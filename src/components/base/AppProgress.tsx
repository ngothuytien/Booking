"use client";

import { Progress, ProgressProps } from "antd";

export interface AppProgressProps extends ProgressProps {}

export default function AppProgress(props: AppProgressProps) {
  return <Progress {...props} />;
}
