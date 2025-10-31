"use client";

import { Drawer, DrawerProps } from "antd";

export interface AppDrawerProps extends DrawerProps {}

export default function AppDrawer(props: AppDrawerProps) {
  return <Drawer {...props} />;
}
