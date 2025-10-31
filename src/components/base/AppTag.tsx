"use client";

import { Tag, TagProps } from "antd";

export interface AppTagProps extends TagProps {}

export default function AppTag(props: AppTagProps) {
  return <Tag {...props} />;
}

AppTag.CheckableTag = Tag.CheckableTag;
