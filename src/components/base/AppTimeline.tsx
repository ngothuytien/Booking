"use client";

import { Timeline, TimelineProps } from "antd";

export interface AppTimelineProps extends TimelineProps {}

export default function AppTimeline(props: AppTimelineProps) {
  return <Timeline {...props} />;
}

AppTimeline.Item = Timeline.Item;
