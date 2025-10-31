"use client";

import { Cascader, CascaderProps } from "antd";
import type { BaseOptionType, DefaultOptionType } from "antd/lib/cascader";

export type AppCascaderProps<D extends BaseOptionType> = CascaderProps<D>;

export default function AppCascader<
  D extends DefaultOptionType | BaseOptionType
>(props: AppCascaderProps<D>) {
  return <Cascader {...props} />;
}
