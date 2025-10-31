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
        d="M2.66699 29.3359H29.3337"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 5.33073V29.3307H19V5.33073C19 3.86406 18.4 2.66406 16.6 2.66406H15.4C13.6 2.66406 13 3.86406 13 5.33073Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 13.3307V29.3307H9.33333V13.3307C9.33333 11.8641 8.8 10.6641 7.2 10.6641H6.13333C4.53333 10.6641 4 11.8641 4 13.3307Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.667 20.0026V29.3359H28.0003V20.0026C28.0003 18.5359 27.467 17.3359 25.867 17.3359H24.8003C23.2003 17.3359 22.667 18.5359 22.667 20.0026Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </svg>
);

const MenuItemReport = createIconComponent(svg);

export default MenuItemReport;
