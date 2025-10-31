"use client";

import { Tree, TreeProps } from "antd";

export interface AppTreeProps extends TreeProps {}

export default function AppTree(props: AppTreeProps) {
  return <Tree {...props} />;
}

AppTree.DirectoryTree = Tree.DirectoryTree;
AppTree.TreeNode = Tree.TreeNode;
