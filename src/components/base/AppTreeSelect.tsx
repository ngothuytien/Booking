"use client";

import { TreeSelect, TreeSelectProps } from "antd";

export interface AppTreeSelectProps extends TreeSelectProps {}

export default function AppTreeSelect(props: AppTreeSelectProps) {
  return <TreeSelect {...props} />;
}

AppTreeSelect.TreeNode = TreeSelect.TreeNode;
