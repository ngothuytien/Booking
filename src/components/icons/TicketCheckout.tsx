import createIconComponent from "src/utilities/createIconComponent";

const svg = () => (
  <svg
    width="24"
    height="25"
    viewBox="0 0 24 25"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M19.5 13C19.5 11.62 20.62 10.5 22 10.5V9.5C22 5.5 21 4.5 17 4.5H7C3 4.5 2 5.5 2 9.5V10C3.38 10 4.5 11.12 4.5 12.5C4.5 13.88 3.38 15 2 15V15.5C2 19.5 3 20.5 7 20.5H17C21 20.5 22 19.5 22 15.5C20.62 15.5 19.5 14.38 19.5 13Z"
      stroke="#4A8854"
      stroke-width="1.5"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M12 8.5V16.5"
      stroke="#4A8854"
      stroke-width="1.5"
      strokeLinecap="round"
    />
    <path
      d="M8 12.5H16"
      stroke="#4A8854"
      stroke-width="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const TicketCheckout = createIconComponent(svg);

export default TicketCheckout;
