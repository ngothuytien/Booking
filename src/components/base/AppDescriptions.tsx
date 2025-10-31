"use client";

import { Descriptions, DescriptionsProps } from "antd";

export interface AppDescriptionsProps extends DescriptionsProps {}

export default function AppDescriptions(props: AppDescriptionsProps) {
  return <Descriptions {...props} />;
}

AppDescriptions.Item = Descriptions.Item;
