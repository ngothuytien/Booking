"use client";

import { Steps, StepsProps } from "antd";

export interface AppStepsProps extends StepsProps {}

export default function AppSteps(props: AppStepsProps) {
  return <Steps {...props} />;
}

AppSteps.Step = Steps.Step;
