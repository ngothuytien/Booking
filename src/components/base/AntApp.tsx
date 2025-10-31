"use client";

import { App, AppProps } from "antd";

export interface AntAppProps extends AppProps {}

export default function AntApp(props: AntAppProps) {
  return <App {...props} />;
}

AntApp.useApp = App.useApp;
