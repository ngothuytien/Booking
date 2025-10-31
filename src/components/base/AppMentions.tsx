"use client";

import { MentionProps, Mentions } from "antd";

export interface AppMentionsProps extends MentionProps {}

export default function AppMentions(props: AppMentionsProps) {
  return <Mentions {...props} />;
}

AppMentions.Option = Mentions.Option;
