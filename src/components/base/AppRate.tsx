"use client";

import { Rate, RateProps } from "antd";
import StarReview from "src/components/icons/StarReview";

export interface AppRateProps extends RateProps {
  rate?: number;
}

export default function AppRate(props: AppRateProps) {
  return (
    <Rate
      {...props}
      character={({ index = 0 }) => {
        if (index >= (props.rate || 0)) {
          return <StarReview strokecolor={"#99A2AF"} className="!text-white" />;
        } else {
          return (
            <StarReview strokecolor={"#FFC107"} className="!text-[#FFC107]" />
          );
        }
      }}
    />
  );
}
