import createIconComponent from "src/utilities/createIconComponent";

const svg = () => (
  <svg
    width="2.91em"
    height="1em"
    viewBox="0 0 140 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g opacity="0.6">
      <rect
        x="30.2857"
        y="32.2857"
        width="79.4286"
        height="15.4286"
        rx="3.14286"
        fill="white"
        stroke="currentColor"
        strokeWidth="0.571429"
      />
      <rect
        x="36.8572"
        y="35.4285"
        width="9.14286"
        height="9.14286"
        rx="1.14286"
        fill="currentColor"
      />
      <rect
        x="50.5714"
        y="37.7144"
        width="50.2857"
        height="1.14286"
        rx="0.285714"
        fill="currentColor"
      />
      <rect
        x="50.5714"
        y="41.1428"
        width="18.2857"
        height="1.14286"
        rx="0.285714"
        fill="currentColor"
      />
    </g>
    <g opacity="0.8">
      <rect
        x="15.3929"
        y="18.3929"
        width="109.214"
        height="21.2143"
        rx="4.32143"
        fill="white"
        stroke="currentColor"
        strokeWidth="0.785714"
      />
      <rect
        x="24.4286"
        y="22.7144"
        width="12.5714"
        height="12.5714"
        rx="1.57143"
        fill="currentColor"
      />
      <rect
        x="43.2857"
        y="25.8572"
        width="69.1429"
        height="1.57143"
        rx="0.392857"
        fill="currentColor"
      />
      <rect
        x="43.2857"
        y="30.5715"
        width="25.1429"
        height="1.57143"
        rx="0.392857"
        fill="currentColor"
      />
    </g>
    <rect
      x="0.5"
      y="0.5"
      width="139"
      height="27"
      rx="5.5"
      fill="white"
      stroke="currentColor"
    />
    <rect x="12" y="6" width="16" height="16" rx="2" fill="currentColor" />
    <rect x="36" y="10" width="88" height="2" rx="0.5" fill="currentColor" />
    <rect x="36" y="16" width="32" height="2" rx="0.5" fill="currentColor" />
  </svg>
);

const NotificationGroup = createIconComponent(svg);

export default NotificationGroup;
