import { useContext } from "react";
import CheckoutContext from "src/app/[locale]/checkout/context/CheckoutContext";

export default function useCheckout() {
  const context = useContext(CheckoutContext);

  if (!context) {
    throw new Error("useCheckout must be use in CheckoutProvider");
  }

  return context;
}
