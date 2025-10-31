"use client";

import { Slider, SliderSingleProps } from "antd";
import { SliderRangeProps } from "antd/lib/slider";

export type AppSliderProps = SliderSingleProps | SliderRangeProps;

export default function AppSlider(props: AppSliderProps) {
  return <Slider {...props} />;
}
