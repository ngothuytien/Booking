"use client";

import { Dropdown, DropdownProps } from "antd";

export interface AppDropdownProps extends DropdownProps {}

export default function AppDropdown(props: AppDropdownProps) {
  return <Dropdown {...props} />;
}

AppDropdown.Button = Dropdown.Button;
