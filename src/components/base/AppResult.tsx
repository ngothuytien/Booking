"use client";

import { Result, ResultProps } from "antd";

export interface AppResultProps extends ResultProps {}

export default function AppResult(props: AppResultProps) {
  return <Result {...props} />;
}
