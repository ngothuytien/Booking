"use client";

import classNames from "classnames";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ReciepeDrawer } from "src/app/[locale]/checkout/components/Actions/Appointment/drawer/ReciepeDrawer";
import AppointmentsList from "src/app/[locale]/checkout/components/Checkout/AppointmentsList";
import CheckoutComplete from "src/app/[locale]/checkout/components/Checkout/CheckoutComplete";
import { PaymentAndTip } from "src/app/[locale]/checkout/components/Checkout/PaymentAndTip";
import useCheckout from "src/app/[locale]/checkout/context/useCheckout";
import { CHECKOUT_STATE } from "src/app/[locale]/checkout/models/Checkout";
import AppMainLoading from "src/components/AppMainLoading";
import { useWindowSize } from "src/hooks/useWindowSize";

interface ExistAppointmentCheckoutProps {
  isChange?: any;
}

const ExistAppointmentCheckout = ({
  isChange,
}: ExistAppointmentCheckoutProps) => {
  const {
    checkoutState,
    selectCheckouId,
    reveravtionSelectId,
    isNotLoadingPage,
    viewAppointment,
    updateCheckoutItem,
    setSelectedCheckoutId,
    setIsNotLoadingPage,
  } = useCheckout();
  const size = useWindowSize();
  const [openReceipt, setOpenReceipt] = useState(false);
  const searchParams = useSearchParams();
  const [needScroll, setNeedScroll] = useState(true);

  useMemo(() => {
    if (checkoutState === CHECKOUT_STATE.COMPLETE_STATE || selectCheckouId) {
      viewAppointment?.(undefined);
      updateCheckoutItem(undefined);
      setSelectedCheckoutId(undefined);
    }
    // setCheckoutState(CHECKOUT_STATE.SELECT_CUSTOMER_SERVICE_STATE);
  }, [isChange]);

  const handleOpenReceipt = (isOpen: boolean) => {
    setOpenReceipt(isOpen);
  };

  useMemo(() => {
    if (
      checkoutState === CHECKOUT_STATE.SELECT_CUSTOMER_SERVICE_STATE &&
      (searchParams.has("bookingId") || searchParams.has("reservationId")) &&
      reveravtionSelectId
    ) {
      const section = document.getElementById(reveravtionSelectId);
      if (section && needScroll) {
        setTimeout(() => {
          section.scrollIntoView();
        }, 100);
        setNeedScroll(false);
      }
    }
  }, [checkoutState]);

  useMemo(() => {
    if (!searchParams.get("bookingId") && !isNotLoadingPage) {
      setIsNotLoadingPage(true);
    }
  }, [searchParams.get("bookingId")]);

  return (
    <div className="h-full">
      {!searchParams.has("reservationId") && (
        <div
          className={classNames(
            (checkoutState !== CHECKOUT_STATE.SELECT_CUSTOMER_SERVICE_STATE ||
              (searchParams.has("bookingId") && size.width <= 768)) &&
              "hidden"
          )}
        >
          <AppointmentsList />
        </div>
      )}
      {checkoutState === CHECKOUT_STATE.PAYMENT_TIP_STATE &&
        size.width > 768 && <PaymentAndTip />}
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

export default ExistAppointmentCheckout;
