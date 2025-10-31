"use client";

import { Popconfirm, PopconfirmProps } from "antd";

export interface AppPopconfirmProps extends PopconfirmProps {}

export default function AppPopconfirm(props: AppPopconfirmProps) {
  return <Popconfirm {...props} />;
}
