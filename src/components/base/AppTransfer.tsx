"use client";

import { Transfer, TransferProps } from "antd";
import type { TransferItem } from "antd/lib/transfer";

export interface AppTransferProps<R> extends TransferProps<R> {}

export default function AppTransfer<R extends TransferItem = TransferItem>(
  props: AppTransferProps<R>
) {
  return <Transfer {...props} />;
}

AppTransfer.List = Transfer.List;
AppTransfer.Operation = Transfer.Operation;
AppTransfer.Search = Transfer.Search;
