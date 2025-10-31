"use client";

import { Pagination, PaginationProps } from "antd";

export interface AppPaginationProps extends PaginationProps {}

export default function AppPagination(props: AppPaginationProps) {
  return <Pagination {...props} />;
}
