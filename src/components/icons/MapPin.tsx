import createIconComponent from "src/utilities/createIconComponent";

const svg = () => (
  <svg
    width="1em"
    height="1em"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <ellipse cx="16" cy="28" rx="16" ry="4" fill="#EDF3EE" />
    <path
      d="M16 0C10.211 0 5.5 4.74367 5.5 10.5758C5.5 18.8627 15.013 27.419 15.4178 27.7783C15.5847 27.9265 15.7923 28 16 28C16.2077 28 16.4153 27.9265 16.5822 27.7795C16.987 27.419 26.5 18.8627 26.5 10.5758C26.5 4.74367 21.789 0 16 0ZM16 16.3333C12.7835 16.3333 10.1667 13.7165 10.1667 10.5C10.1667 7.2835 12.7835 4.66667 16 4.66667C19.2165 4.66667 21.8333 7.2835 21.8333 10.5C21.8333 13.7165 19.2165 16.3333 16 16.3333Z"
      fill="#4A8854"
    />
  </svg>
);

const MapPin = createIconComponent(svg);

export default MapPin;
