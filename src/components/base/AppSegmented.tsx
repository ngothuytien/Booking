"use client";

import { Segmented, SegmentedProps } from "antd";
import { ForwardedRef, forwardRef } from "react";

export interface AppSegmentedProps extends SegmentedProps {}

const AppSegmented = forwardRef(function AppSegmented(
  props: AppSegmentedProps,
  ref: ForwardedRef<HTMLDivElement>
) {
  return <Segmented {...props} ref={ref} />;
});

export default AppSegmented;
