"use client";

import { Space, SpaceProps } from "antd";

export interface AppSpaceProps extends SpaceProps {}

export default function AppSpace(props: AppSpaceProps) {
  return <Space {...props} />;
}

AppSpace.Compact = Space.Compact;
