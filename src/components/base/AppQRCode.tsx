"use client";

import { QRCode, QRCodeProps } from "antd";

export interface AppQRCodeProps extends QRCodeProps {}

export default function AppQRCode(props: AppQRCodeProps) {
  return <QRCode {...props} />;
}
