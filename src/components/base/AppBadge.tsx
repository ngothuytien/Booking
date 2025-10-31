"use client";

import { Badge, BadgeProps } from "antd";

export interface AppBadgeProps extends BadgeProps {}

export default function AppBadge(props: AppBadgeProps) {
  return <Badge {...props} />;
}
