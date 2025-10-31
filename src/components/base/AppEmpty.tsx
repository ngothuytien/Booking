"use client";

import { Empty, EmptyProps } from "antd";

export interface AppEmptyProps extends EmptyProps {}

export default function AppEmpty(props: AppEmptyProps) {
  return <Empty {...props} />;
}
