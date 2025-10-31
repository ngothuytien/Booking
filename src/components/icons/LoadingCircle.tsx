"use client";

import createIconComponent from "src/utilities/createIconComponent";

const svg = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 54 54"
    fill="none"
  >
    <circle cx="27" cy="27" r="25" stroke="#EDF3EE" strokeWidth="3" />
    <path
      d="M27 2C30.283 2 33.5339 2.64664 36.5671 3.90301C39.6002 5.15938 42.3562 7.00086 44.6777 9.32233C46.9991 11.6438 48.8406 14.3998 50.097 17.4329C51.3534 20.4661 52 23.717 52 27C52 30.283 51.3534 33.5339 50.097 36.5671C48.8406 39.6002 46.9991 42.3562 44.6777 44.6777C42.3562 46.9991 39.6002 48.8406 36.5671 50.097C33.5339 51.3534 30.283 52 27 52"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

const LoadingCircle = createIconComponent(svg);

export default LoadingCircle;
