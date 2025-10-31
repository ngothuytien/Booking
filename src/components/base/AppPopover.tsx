"use client";

import { Popover, PopoverProps } from "antd";

export interface AppPopoverProps extends PopoverProps {}

export default function AppPopover(props: AppPopoverProps) {
  return <Popover {...props} />;
}
