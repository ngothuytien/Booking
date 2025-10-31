"use client";

import { Menu, MenuProps } from "antd";

export interface AppMenuProps extends MenuProps {}

export default function AppMenu(props: AppMenuProps) {
  return <Menu {...props} />;
}

AppMenu.Item = Menu.Item;
AppMenu.ItemGroup = Menu.ItemGroup;
