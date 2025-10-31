"use client";

import { Row, RowProps } from "antd";

export interface AppRowProps extends RowProps {}

export default function AppRow(props: AppRowProps) {
  return <Row {...props} />;
}
