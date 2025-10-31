import createIconComponent from "src/utilities/createIconComponent";

const svg = () => (
  <svg
    width="1em"
    height="1em"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M29.334 8.00008V11.2267C29.334 13.3334 28.0007 14.6667 25.894 14.6667H21.334V5.34675C21.334 3.86675 22.5473 2.66675 24.0273 2.66675C25.4807 2.68008 26.814 3.26675 27.774 4.22675C28.734 5.20008 29.334 6.53341 29.334 8.00008Z"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M2.66602 9.33341V28.0001C2.66602 29.1067 3.91935 29.7334 4.79935 29.0668L7.07935 27.3601C7.61268 26.9601 8.35935 27.0134 8.83935 27.4934L11.0527 29.7201C11.5727 30.2401 12.426 30.2401 12.946 29.7201L15.186 27.4801C15.6527 27.0134 16.3993 26.9601 16.9193 27.3601L19.1993 29.0668C20.0793 29.7201 21.3327 29.0934 21.3327 28.0001V5.33341C21.3327 3.86675 22.5327 2.66675 23.9993 2.66675H9.33268H7.99935C3.99935 2.66675 2.66602 5.05341 2.66602 8.00008V9.33341Z"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-miterlimit="10"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M12 17.3464H16"
      stroke="currentColor"
      stroke-width="1.5"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M12 12.0129H16"
      stroke="currentColor"
      stroke-width="1.5"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M7.99414 17.3333H8.00612"
      stroke="currentColor"
      stroke-width="2"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M7.99414 12H8.00612"
      stroke="currentColor"
      stroke-width="2"
      strokeLinecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

const MenuItemCheckout = createIconComponent(svg);

export default MenuItemCheckout;
