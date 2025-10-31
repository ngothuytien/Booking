"use client";

import Icon from "@ant-design/icons";
import { ComponentProps } from "react";

interface ExpandRightProps extends ComponentProps<typeof Icon> {}

const ExpandRight = (props: ExpandRightProps) => {
  return <Icon {...props} component={svg} />;
};

export default ExpandRight;

const svg = () => (
  <svg
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="1em" height="1em" fill="transparent" />
    <path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2" />
  </svg>
);
