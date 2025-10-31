import createIconComponent from "src/utilities/createIconComponent";

const svg = () => (
  <svg
    width="1.01em"
    height="1em"
    viewBox="0 0 29 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M11.9167 4.66663H4.75C4.19771 4.66663 3.75 5.11434 3.75 5.66663V20C3.75 20.5522 4.19772 21 4.75 21H11.9167"
      stroke="currentColor"
      stroke-width="1.5"
    />
    <path
      d="M16.5833 7H23.75C24.3023 7 24.75 7.44772 24.75 8V22.3333C24.75 22.8856 24.3023 23.3333 23.75 23.3333H16.5833"
      stroke="currentColor"
      stroke-width="1.5"
    />
    <path d="M14.25 2.33337V25.6667" stroke="currentColor" stroke-width="1.5" />
  </svg>
);

const BillSplit = createIconComponent(svg);

export default BillSplit;
