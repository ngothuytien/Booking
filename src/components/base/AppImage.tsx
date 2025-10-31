"use client";

import { Image, ImageProps } from "antd";

export interface AppImageProps extends ImageProps {}

export default function AppImage(props: AppImageProps) {
  return <Image {...props} alt={props.alt} />;
}

AppImage.PreviewGroup = Image.PreviewGroup;
