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
      d="M2.58301 14.7118H22.4163"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M22.4163 11.9934V20.3351C22.3813 23.6601 21.4713 24.5001 18.0063 24.5001H6.99304C3.46971 24.5001 2.58301 23.6251 2.58301 20.1484V11.9934C2.58301 8.84339 3.31801 7.82839 6.08301 7.66506C6.36301 7.65339 6.66638 7.64172 6.99304 7.64172H18.0063C21.5296 7.64172 22.4163 8.51672 22.4163 11.9934Z"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M25.9163 7.85167V16.0067C25.9163 19.1567 25.1813 20.1717 22.4163 20.335V11.9933C22.4163 8.51667 21.5296 7.64167 18.0063 7.64167H6.99304C6.66638 7.64167 6.36301 7.65333 6.08301 7.665C6.11801 4.34 7.02804 3.5 10.493 3.5H21.5063C25.0296 3.5 25.9163 4.375 25.9163 7.85167Z"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M6.375 20.7784H8.38163"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M10.8779 20.7784H14.8913"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

const Card = createIconComponent(svg);

export default Card;
