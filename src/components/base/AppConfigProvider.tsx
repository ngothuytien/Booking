"use client";

import { ConfigProvider } from "antd";
import { ConfigProviderProps } from "antd/lib/config-provider";

export interface AppConfigProviderProps extends ConfigProviderProps {}

export default function AppConfigProvider(props: AppConfigProviderProps) {
  return <ConfigProvider {...props} />;
}
