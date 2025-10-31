"use client";

import { List, ListProps } from "antd";

export interface AppListProps<T> extends ListProps<T> {}

export default function AppList<T>(props: AppListProps<T>) {
  return <List {...props} />;
}

AppList.Item = List.Item;
