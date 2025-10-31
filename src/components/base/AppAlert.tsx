"use client";

import { Alert, AlertProps } from "antd";

export interface AppAlertProps extends AlertProps {}

export default function AppAlert(props: AppAlertProps) {
  return <Alert {...props} />;
}
