import createIconComponent from "src/utilities/createIconComponent";

const cashSvg = () => (
  <svg
    width="29"
    height="28"
    viewBox="0 0 29 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect
      x="3.25"
      y="5.75"
      width="23.5"
      height="16.5"
      rx="2.25"
      stroke="currentColor"
      stroke-width="1.5"
    />
    <path
      d="M12.333 17.9998C12.1717 17.9998 12.0323 17.9448 11.915 17.8348C11.805 17.7174 11.75 17.5781 11.75 17.4168C11.75 17.2481 11.805 17.1124 11.915 17.0098C12.0323 16.8998 12.1717 16.8448 12.333 16.8448H12.762V14.5898H12.256C12.1167 14.5898 11.9957 14.5458 11.893 14.4578C11.7977 14.3624 11.75 14.2451 11.75 14.1058C11.75 13.9591 11.7977 13.8418 11.893 13.7538C11.9957 13.6658 12.1167 13.6218 12.256 13.6218H12.762V12.5328C12.762 11.8068 12.9747 11.2274 13.4 10.7948C13.8327 10.3548 14.4853 10.1348 15.358 10.1348C15.732 10.1348 16.1097 10.1898 16.491 10.2998C16.8723 10.4098 17.184 10.5564 17.426 10.7398C17.5873 10.8571 17.6753 10.9928 17.69 11.1468C17.712 11.2934 17.6827 11.4291 17.602 11.5538C17.5287 11.6711 17.4187 11.7481 17.272 11.7848C17.1327 11.8141 16.9787 11.7738 16.81 11.6638C16.59 11.5171 16.3627 11.4144 16.128 11.3558C15.8933 11.2971 15.6587 11.2678 15.424 11.2678C14.9987 11.2678 14.6833 11.3741 14.478 11.5868C14.2727 11.7921 14.17 12.0891 14.17 12.4778V13.6218H15.567C15.7137 13.6218 15.8347 13.6658 15.93 13.7538C16.0327 13.8418 16.084 13.9591 16.084 14.1058C16.084 14.2451 16.0327 14.3624 15.93 14.4578C15.8347 14.5458 15.7137 14.5898 15.567 14.5898H14.17V16.8448H17.03C17.1987 16.8448 17.338 16.8998 17.448 17.0098C17.558 17.1124 17.613 17.2481 17.613 17.4168C17.613 17.5781 17.558 17.7174 17.448 17.8348C17.338 17.9448 17.1987 17.9998 17.03 17.9998H12.333Z"
      fill="currentColor"
    />
  </svg>
);

export const CashIcon = createIconComponent(cashSvg);

const cardSvg = () => (
  <svg
    width="29"
    height="28"
    viewBox="0 0 29 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M2.58301 14.7119H22.4163"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M22.4163 11.9933V20.3349C22.3813 23.6599 21.4713 24.4999 18.0063 24.4999H6.99304C3.46971 24.4999 2.58301 23.6249 2.58301 20.1483V11.9933C2.58301 8.84327 3.31801 7.82827 6.08301 7.66494C6.36301 7.65327 6.66638 7.6416 6.99304 7.6416H18.0063C21.5296 7.6416 22.4163 8.5166 22.4163 11.9933Z"
      stroke="currentColor"
      stroke-width="1.5"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M25.9163 7.85167V16.0067C25.9163 19.1567 25.1813 20.1717 22.4163 20.335V11.9933C22.4163 8.51667 21.5296 7.64167 18.0063 7.64167H6.99304C6.66638 7.64167 6.36301 7.65333 6.08301 7.665C6.11801 4.34 7.02804 3.5 10.493 3.5H21.5063C25.0296 3.5 25.9163 4.375 25.9163 7.85167Z"
      stroke="currentColor"
      stroke-width="1.5"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M6.375 20.7783H8.38163"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M10.8779 20.7783H14.8913"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

export const CardIcon = createIconComponent(cardSvg);

const bankSvg = () => (
  <svg
    width="29"
    height="28"
    viewBox="0 0 29 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M15.1813 2.50848L25.6813 6.70845C26.0897 6.87178 26.4163 7.36177 26.4163 7.79344V11.6668C26.4163 12.3084 25.8913 12.8334 25.2497 12.8334H4.24967C3.60801 12.8334 3.08301 12.3084 3.08301 11.6668V7.79344C3.08301 7.36177 3.40968 6.87178 3.81801 6.70845L14.318 2.50848C14.5513 2.41514 14.948 2.41514 15.1813 2.50848Z"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M26.4163 25.6667H3.08301V22.1667C3.08301 21.525 3.60801 21 4.24967 21H25.2497C25.8913 21 26.4163 21.525 26.4163 22.1667V25.6667Z"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M5.41699 21.0002V12.8335"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M10.083 21.0002V12.8335"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M14.75 21.0002V12.8335"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M19.417 21.0002V12.8335"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M24.083 21.0002V12.8335"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M1.91699 25.6665H27.5837"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M14.75 9.9165C15.7165 9.9165 16.5 9.133 16.5 8.1665C16.5 7.20001 15.7165 6.4165 14.75 6.4165C13.7835 6.4165 13 7.20001 13 8.1665C13 9.133 13.7835 9.9165 14.75 9.9165Z"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

export const BankIcon = createIconComponent(bankSvg);

const splitPaySvg = () => (
  <svg
    width="29"
    height="28"
    viewBox="0 0 29 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M11.9167 4.6665H4.75C4.19771 4.6665 3.75 5.11422 3.75 5.6665V19.9998C3.75 20.5521 4.19772 20.9998 4.75 20.9998H11.9167"
      stroke="currentColor"
      stroke-width="1.5"
    />
    <path
      d="M16.5833 7H23.75C24.3023 7 24.75 7.44772 24.75 8V22.3333C24.75 22.8856 24.3023 23.3333 23.75 23.3333H16.5833"
      stroke="currentColor"
      stroke-width="1.5"
    />
    <path d="M14.25 2.3335V25.6668" stroke="currentColor" stroke-width="1.5" />
  </svg>
);

export const SplitPayIcon = createIconComponent(splitPaySvg);
