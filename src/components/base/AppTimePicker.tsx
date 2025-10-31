"use client";

import { TimePicker, TimePickerProps } from "antd";

export interface AppTimePickerProps extends TimePickerProps {}

export default function AppTimePicker(props: AppTimePickerProps) {
  return <TimePicker {...props} />;
}

AppTimePicker.RangePicker = TimePicker.RangePicker;
