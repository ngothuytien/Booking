"use client";

import { StarFilled, StarOutlined } from "@ant-design/icons";
import { ReactNode } from "react";

interface StarCheckboxProps {
  value?: boolean;
  label?: ReactNode;
  onChange?: (value?: boolean) => void;
}

const StarCheckbox = ({
  value = false,
  label = "",
  onChange,
}: StarCheckboxProps) => {
  return (
    <div
      className="inline-flex items-center gap-2 cursor-pointer group"
      onClick={() => onChange?.(!value)}
    >
      <span className="text-base">
        {value ? (
          <StarFilled className="!text-orange-300" />
        ) : (
          <StarOutlined className="group-hover:text-orange-400 transition-colors duration-300" />
        )}
      </span>
      <span>{label}</span>
    </div>
  );
};

export default StarCheckbox;
