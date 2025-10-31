"use client";

import { Layout, LayoutProps, SiderProps } from "antd";
import { styled } from "twin.macro";

export interface AppLayoutProps extends LayoutProps {}

export default function AppLayout(props: AppLayoutProps) {
  return <Layout {...props} />;
}

export function AppLayoutSider(props: SiderProps) {
  return <Layout.Sider {...props} />;
}

export function AppLayoutContent(props: LayoutProps) {
  return <Layout.Content {...props} />;
}

export function AppLayoutFooter(props: LayoutProps) {
  return <Layout.Footer {...props} />;
}

export const AppLayoutHeader = styled(Layout.Header)`
  padding-inline: 0 !important;
`;
