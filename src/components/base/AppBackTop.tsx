"use client";

import { BackTop, BackTopProps } from "antd";

export interface AppBackTopProps extends BackTopProps {}

export default function AppBackTop(props: AppBackTopProps) {
  return <BackTop {...props} />;
}
