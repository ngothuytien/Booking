import createIconComponent from "src/utilities/createIconComponent";

const svg = () => (
  <svg
    width="2.93em"
    height="1em"
    viewBox="0 0 141 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="140" height="48" transform="translate(0.5)" fill="white" />
    <path
      d="M37.5 24.5C37.5 24.7761 37.2761 25 37 25H14C13.7239 25 13.5 24.7761 13.5 24.5V23.5C13.5 23.2239 13.7239 23 14 23H37C37.2761 23 37.5 23.2239 37.5 23.5V24.5Z"
      fill="currentColor"
    />
    <rect
      x="40.5"
      y="19"
      width="17"
      height="2"
      rx="0.5"
      transform="rotate(180 40.5 19)"
      fill="currentColor"
    />
    <rect
      x="40.5"
      y="31"
      width="17"
      height="2"
      rx="0.5"
      transform="rotate(180 40.5 31)"
      fill="currentColor"
    />
    <path
      d="M102.5 23.5C102.5 23.2239 102.724 23 103 23H127C127.276 23 127.5 23.2239 127.5 23.5V24.5C127.5 24.7761 127.276 25 127 25H103C102.724 25 102.5 24.7761 102.5 24.5V23.5Z"
      fill="currentColor"
    />
    <rect x="100.5" y="29" width="17" height="2" rx="0.5" fill="currentColor" />
    <rect x="100.5" y="17" width="17" height="2" rx="0.5" fill="currentColor" />
    <circle cx="70.5" cy="24" r="24" fill="white" />
    <path
      d="M89.1074 37.5191C85.8885 41.9495 81.1943 45.0861 75.8692 46.3645C70.5442 47.6429 64.9377 46.9794 60.0582 44.4931C55.1787 42.0069 51.3465 37.8612 49.2508 32.8017C47.1551 27.7422 46.9334 22.1009 48.6257 16.8926C50.318 11.6843 53.8132 7.25067 58.4825 4.38928C63.1519 1.52788 68.689 0.426475 74.098 1.28317C79.5069 2.13986 84.4327 4.89843 87.9893 9.0627C91.546 13.227 93.5 18.5236 93.5 24"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M89.2071 25.7071C88.5771 25.0771 89.0233 24 89.9142 24H97.0858C97.9767 24 98.4229 25.0771 97.7929 25.7071L94.2071 29.2929C93.8166 29.6834 93.1834 29.6834 92.7929 29.2929L89.2071 25.7071Z"
      fill="currentColor"
    />
    <path
      d="M69.5 11V24L78.5 31.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ClockSlide = createIconComponent(svg);

export default ClockSlide;
