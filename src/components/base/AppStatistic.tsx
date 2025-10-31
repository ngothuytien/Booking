"use client";

import { Statistic, StatisticProps } from "antd";

export interface AppStatisticProps extends StatisticProps {}

export default function AppStatistic(props: AppStatisticProps) {
  return <Statistic {...props} />;
}

AppStatistic.Countdown = Statistic.Countdown;
