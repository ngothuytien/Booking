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
        d="M10.6665 15.199C10.6665 16.2256 11.4665 17.0656 12.4398 17.0656H14.4398C15.2932 17.0656 15.9865 16.3323 15.9865 15.439C15.9865 14.4656 15.5598 14.119 14.9332 13.8923L11.7332 12.7723C11.0932 12.5456 10.6665 12.199 10.6665 11.2256C10.6665 10.3323 11.3598 9.59895 12.2132 9.59895H14.2132C15.1998 9.61229 15.9998 10.439 15.9998 11.4656"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.3335 17.1328V18.1195"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.3335 8.54688V9.58688"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.3198 23.9733C19.2035 23.9733 23.9732 19.2037 23.9732 13.32C23.9732 7.43632 19.2035 2.66666 13.3198 2.66666C7.43616 2.66666 2.6665 7.43632 2.6665 13.32C2.6665 19.2037 7.43616 23.9733 13.3198 23.9733Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.3066 26.5067C18.5066 28.2 20.4666 29.3067 22.7066 29.3067C26.3466 29.3067 29.3066 26.3467 29.3066 22.7067C29.3066 20.4933 28.2133 18.5333 26.5466 17.3333"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </svg>
);

const MenuItemTransactions = createIconComponent(svg);

export default MenuItemTransactions;
