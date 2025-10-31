import createIconComponent from "src/utilities/createIconComponent";

const svg = () => (
  <svg
    width="1em"
    height="1em"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g opacity="0.7">
      <path
        d="M4.01318 14.9603V20.947C4.01318 26.9336 6.41318 29.3336 12.3999 29.3336H19.5865C25.5732 29.3336 27.9732 26.9336 27.9732 20.947V14.9603"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 16C18.44 16 20.24 14.0133 20 11.5733L19.12 2.66667H12.8933L12 11.5733C11.76 14.0133 13.56 16 16 16Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24.4131 16C27.1064 16 29.0797 13.8133 28.8131 11.1333L28.4397 7.46667C27.9597 4 26.6264 2.66667 23.1331 2.66667H19.0664L19.9997 12.0133C20.2264 14.2133 22.2131 16 24.4131 16Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.51984 16C9.71984 16 11.7065 14.2133 11.9198 12.0133L12.2132 9.06667L12.8532 2.66667H8.78651C5.29318 2.66667 3.95984 4 3.47984 7.46667L3.11984 11.1333C2.85318 13.8133 4.82651 16 7.51984 16Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.9998 22.6667C13.7732 22.6667 12.6665 23.7733 12.6665 26V29.3333H19.3332V26C19.3332 23.7733 18.2265 22.6667 15.9998 22.6667Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </svg>
);

const MenuItemStore = createIconComponent(svg);

export default MenuItemStore;
