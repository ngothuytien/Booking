"use client";

import Icon from "@ant-design/icons";
import { ComponentProps } from "react";

type SvgIconProps = ComponentProps<typeof Icon>;

export default function createIconComponent(svg: () => JSX.Element) {
  const IconComponent = (props: SvgIconProps) => {
    return <Icon {...props} component={svg} />;
  };

  return IconComponent;
}
