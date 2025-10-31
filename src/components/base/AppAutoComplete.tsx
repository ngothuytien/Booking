"use client";

import { AutoComplete, AutoCompleteProps } from "antd";

export interface AppAutoCompleteProps extends AutoCompleteProps {}

export default function AppAutoComplete(props: AppAutoCompleteProps) {
  return <AutoComplete {...props} />;
}

AppAutoComplete.Option = AutoComplete.Option;
