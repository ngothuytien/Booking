"use client";

import Icon from "@ant-design/icons";
import { ComponentProps } from "react";

interface ChevronLeftProps extends ComponentProps<typeof Icon> {}

const ChevronLeft = (props: ChevronLeftProps) => {
  return <Icon {...props} component={svg} />;
};

export default ChevronLeft;

const svg = () => (
  <svg
    width="0.57em"
    height="1em"
    viewBox="0 0 15 26"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M14 1L2 13L14 25" stroke="currentColor" strokeWidth="2" />
  </svg>
);
