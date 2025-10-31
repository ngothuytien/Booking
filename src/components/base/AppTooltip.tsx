"use client";

import { Tooltip, TooltipProps } from "antd";
import { theme } from "twin.macro";

export type AppTooltipProps = TooltipProps & {
  textColor?: string;
};

export default function AppTooltip({
  color = "white",
  textColor = theme`colors.neutral.100`,
  ...props
}: AppTooltipProps) {
  return (
    <Tooltip
      color="white"
      overlayInnerStyle={{ color: textColor }}
      {...props}
    />
  );
}
