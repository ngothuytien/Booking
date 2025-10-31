"use client";

import { Tour, TourProps } from "antd";

export interface AppTourProps extends TourProps {}

export default function AppTour(props: AppTourProps) {
  return <Tour {...props} />;
}
