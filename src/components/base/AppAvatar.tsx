"use client";

import { Avatar, AvatarProps } from "antd";

export interface AppAvatarProps extends AvatarProps {}

export default function AppAvatar(props: AppAvatarProps) {
  return <Avatar {...props} size={props.size ?? 40} />;
}

AppAvatar.Group = Avatar.Group;
