"use client";

import Icon from "@ant-design/icons";
import { ComponentProps } from "react";

interface ExpandLeftProps extends ComponentProps<typeof Icon> {}

const ExpandLeft = (props: ExpandLeftProps) => {
  return <Icon {...props} component={svg} />;
};

export default ExpandLeft;

const svg = () => (
  <svg
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="1em" height="1em" fill="transparent" />
    <path d="M15 6L9 12L15 18" stroke="currentColor" strokeWidth="2" />
  </svg>
);
