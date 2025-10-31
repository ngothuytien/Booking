"use client";

import { Typography } from "antd";
import type { TypographyProps } from "antd/lib/typography/Typography";

export interface AppTypographyProps
  extends TypographyProps<keyof JSX.IntrinsicElements> {}

export default function AppTypography(props: AppTypographyProps) {
  return <Typography {...props} />;
}

AppTypography.Link = Typography.Link;
AppTypography.Paragraph = Typography.Paragraph;
AppTypography.Text = Typography.Text;
AppTypography.Title = Typography.Title;
