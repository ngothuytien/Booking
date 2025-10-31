"use client";

import { Card, CardProps } from "antd";
import { CardGridProps, CardMetaProps } from "antd/lib/card";

export interface AppCardProps extends CardProps {}

export default function AppCard(props: AppCardProps) {
  return <Card {...props} />;
}

export function AppCardGrid(props: CardGridProps) {
  return <Card.Grid {...props} />;
}

export function AppCardMeta(props: CardMetaProps) {
  return <Card.Meta {...props} />;
}
