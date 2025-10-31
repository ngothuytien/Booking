import Icon from "@ant-design/icons";
import { ComponentProps } from "react";

interface StarProps extends ComponentProps<typeof Icon> {
  strokecolor: string;
}

const StarReview = (props: StarProps) => {
  return (
    <Icon {...props} component={svg} style={{ stroke: props.strokecolor }} />
  );
};

export default StarReview;

const svg = () => (
  <svg
    width="27"
    height="26"
    viewBox="0 0 27 26"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M13.5 1.61804L16.1677 9.82827L16.2799 10.1738H16.6432H25.276L18.2919 15.248L17.998 15.4615L18.1103 15.807L20.7779 24.0172L13.7939 18.943L13.5 18.7295L13.2061 18.943L6.22206 24.0172L8.88973 15.807L9.00199 15.4615L8.70809 15.248L1.72405 10.1738H10.3568H10.7201L10.8323 9.82827L13.5 1.61804Z"
      stroke="strokecolor"
    />
  </svg>
);
