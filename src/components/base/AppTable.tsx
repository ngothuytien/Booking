"use client";

import { Table, TableProps } from "antd";

export interface AppTableProps<RecordType> extends TableProps<RecordType> {}

export default function AppTable<RecordType extends object>(
  props: AppTableProps<RecordType>
) {
  return <Table<RecordType> {...props} />;
}

AppTable.Column = Table.Column;
AppTable.ColumnGroup = Table.ColumnGroup;
