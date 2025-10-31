"use client";

import { Breadcrumb, BreadcrumbProps } from "antd";

export type AppBreadcrumbProps = BreadcrumbProps & {};

export default function AppBreadcrumb(props: AppBreadcrumbProps) {
  return <Breadcrumb {...props} />;
}
