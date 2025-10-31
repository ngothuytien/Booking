"use client";

import { Col, ColProps } from "antd";

export interface AppColProps extends ColProps {}

export default function AppCol(props: AppColProps) {
  return <Col {...props} />;
}
