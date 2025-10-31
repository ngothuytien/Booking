"use client";

import MenuCheckout from "src/app/[locale]/checkout/components/Checkout";
import CheckoutProvider from "src/app/[locale]/checkout/context/CheckoutProvider";

const CheckoutPage = () => {
  return (
    <CheckoutProvider>
      <MenuCheckout />
    </CheckoutProvider>
  );
};

export default CheckoutPage;
