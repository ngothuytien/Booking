"use client";

import Icon from "@ant-design/icons";
import { ComponentProps } from "react";

interface ChevronRightProps extends ComponentProps<typeof Icon> {}

const ChevronRight = (props: ChevronRightProps) => {
  return <Icon {...props} component={svg} />;
};

export default ChevronRight;

const svg = () => (
  <svg
    width="0.57em"
    height="1em"
    viewBox="0 0 15 26"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M1 1L13 13L1 25" stroke="currentColor" strokeWidth="2" />
  </svg>
);
