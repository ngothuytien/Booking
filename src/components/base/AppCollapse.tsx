"use client";

import { Collapse, CollapseProps } from "antd";

export interface AppCollapseProps extends CollapseProps {}

export default function AppCollapse(props: AppCollapseProps) {
  return <Collapse {...props} />;
}

AppCollapse.Panel = Collapse.Panel;
