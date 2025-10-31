import createIconComponent from "src/utilities/createIconComponent";

const svg = () => (
  <svg
    width="1em"
    height="1em"
    viewBox="0 0 21 21"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M17.7232 1.25895C18.6613 0.946244 19.5538 1.83873 19.2411 2.77684L14.1845 17.9467C13.8561 18.9318 12.5163 19.0631 12.0029 18.1603L8.9078 12.7172C8.64089 12.2478 8.25223 11.8591 7.78283 11.5922L2.33973 8.49712C1.437 7.9838 1.56824 6.64394 2.55342 6.31555L17.7232 1.25895Z"
      stroke="currentColor"
      stroke-width="1.5"
    />
    <path
      d="M10.7852 9.71436L8.78516 11.7144"
      stroke="currentColor"
      stroke-width="1.5"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

const SendEmail = createIconComponent(svg);

export default SendEmail;
