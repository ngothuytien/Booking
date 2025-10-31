"use client";

import { useMemo, useState } from "react";
import { ReciepeDrawer } from "src/app/[locale]/checkout/components/Actions/Appointment/drawer/ReciepeDrawer";
import CheckoutComplete from "src/app/[locale]/checkout/components/Checkout/CheckoutComplete";
import { PaymentAndTip } from "src/app/[locale]/checkout/components/Checkout/PaymentAndTip";
import useCheckout from "src/app/[locale]/checkout/context/useCheckout";
import { CHECKOUT_STATE } from "src/app/[locale]/checkout/models/Checkout";
import AppMainLoading from "src/components/AppMainLoading";
import useLocation from "src/hooks/useLocation";
import usePartyId from "src/hooks/usePartyId";
import { useWindowSize } from "src/hooks/useWindowSize";

const NewCheckout = ({ isChange }: { isChange?: any }) => {
  const [openReceipt, setOpenReceipt] = useState(false);
  const handleOpenReceipt = (isOpen: boolean) => {
    setOpenReceipt(isOpen);
  };
  const size = useWindowSize();

  const {
    checkoutState,
    selectCheckouId,
    viewAppointment,
    setCheckoutState,
    updateCheckoutItem,
    setSelectedCheckoutId,
    setCanReset,
  } = useCheckout();

  const partyId = usePartyId();
  const { currentLocation } = useLocation();

  const initNewCheckout = () => {
    const draft = {
      party_id: partyId,
      location_id: currentLocation?.id,
      location: {
        name: currentLocation?.name,
        address: currentLocation?.address,
      },
      customer: undefined,
      products: undefined,
      tips: 0,
      total_products: 0,
      discount: 0,
      amounts: undefined,
      paid: 0,
    };
    updateCheckoutItem(draft);
  };

  useMemo(() => {
    if (checkoutState === CHECKOUT_STATE.COMPLETE_STATE || selectCheckouId) {
      updateCheckoutItem(undefined);
      viewAppointment?.(undefined);
      setSelectedCheckoutId(undefined);
    }
    initNewCheckout();
    setCheckoutState(CHECKOUT_STATE.SELECT_CUSTOMER_SERVICE_STATE);
    setCanReset(true);
  }, [isChange]);

  return (
    <div className="h-full">
      {((size.width > 768 &&
        checkoutState === CHECKOUT_STATE.SELECT_CUSTOMER_SERVICE_STATE) ||
        checkoutState === CHECKOUT_STATE.PAYMENT_TIP_STATE) && (
        <PaymentAndTip isChange={isChange} />
      )}
      {checkoutState === CHECKOUT_STATE.LOADING && (
        <AppMainLoading state={true} />
      )}
      {checkoutState === CHECKOUT_STATE.COMPLETE_STATE && (
        <CheckoutComplete handleOpenReceipt={handleOpenReceipt} />
      )}
      {checkoutState === CHECKOUT_STATE.COMPLETE_STATE && (
        <ReciepeDrawer
          isOpen={size.width > 768 ? true : openReceipt}
          setOpenReceipt={setOpenReceipt}
        />
      )}
    </div>
  );
};

export default NewCheckout;
