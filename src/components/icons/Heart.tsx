import createIconComponent from "src/utilities/createIconComponent";

const svg = () => (
  <svg
    width="1em"
    height="1em"
    viewBox="0 0 8 8"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M7.2235 0.978635C6.36726 0.248961 5.09385 0.380208 4.30793 1.19113L4.00012 1.50831L3.69231 1.19113C2.90795 0.380208 1.63297 0.248961 0.77674 0.978635C-0.204492 1.81612 -0.256054 3.31922 0.622055 4.22701L3.64544 7.34883C3.84075 7.55039 4.15793 7.55039 4.35324 7.34883L7.37662 4.22701C8.25629 3.31922 8.20473 1.81612 7.2235 0.978635Z"
      fill="currentColor"
    />
  </svg>
);

const Heart = createIconComponent(svg);

export default Heart;
