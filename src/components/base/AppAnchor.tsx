"use client";

import { Anchor, AnchorProps } from "antd";

export interface AppAnchorProps extends AnchorProps {}

export default function AppAnchor(props: AppAnchorProps) {
  return <Anchor {...props} />;
}

AppAnchor.Link = Anchor.Link;
