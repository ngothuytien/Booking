"use client";

import { Divider, DividerProps } from "antd";

export interface AppDividerProps extends DividerProps {}

export default function AppDivider(props: AppDividerProps) {
  return <Divider {...props} />;
}
