import { FormInstance } from "antd";
import { useMemo, useState } from "react";
import { ConsentModal } from "src/app/[locale]/checkout/components/Actions/common/consentModal";
import useCheckout from "src/app/[locale]/checkout/context/useCheckout";
import {
  CHECKOUT_STATE,
  MENU_CHECKOUT,
} from "src/app/[locale]/checkout/models/Checkout";
import AppButton from "src/components/base/AppButton";
import AppTypography from "src/components/base/AppTypography";
import DeleteButton from "src/components/icons/DeleteButton";
import { useWindowSize } from "src/hooks/useWindowSize";
import { formatCurrency } from "src/utilities/number";
import { twMerge } from "tailwind-merge";

export const MainFooter = ({
  handleCloseMainModal,
  form,
  isPending,
}: {
  handleCloseMainModal: () => void;
  form: FormInstance;
  isPending?: boolean;
}) => {
  const [consentModal, setConsentModal] = useState<{
    isOpen: boolean;
    type: "DELETE" | undefined;
  }>({
    isOpen: false,
    type: undefined,
  });
  const {
    checkout,
    checkoutState,
    PAGE_TYPE,
    canReset,
    reveravtionSelectId,
    setCheckoutState,
    setTotalMoney,
    updateCheckoutItem,
    setCanReset,
  } = useCheckout();
  const size = useWindowSize();

  const countTotalMoney = () => {
    const productsPrice = checkout?.products?.reduce((total, product) => {
      return total + (product?.price || 0);
    }, 0);

    const amountsPrice = checkout?.amounts?.reduce((total, amount) => {
      return total + (amount?.money || 0);
    }, 0);

    const total =
      (productsPrice || 0) + (amountsPrice || 0) + (checkout?.tips || 0);

    const paid = checkout?.paid || 0;
    return total - paid;
  };

  const totalPrice = useMemo(() => {
    return countTotalMoney();
  }, [checkout]);

  useMemo(() => {
    if (checkout) {
      const total = countTotalMoney();
      setTotalMoney(total);
    }
  }, [checkout]);

  const handleStateOfCheckout = () => {
    if (PAGE_TYPE === MENU_CHECKOUT.NEW_CHECKOUT_MENU && size.width > 768) {
      form.submit();
      return;
    }

    if (checkoutState === CHECKOUT_STATE.SELECT_CUSTOMER_SERVICE_STATE) {
      setCheckoutState(CHECKOUT_STATE.PAYMENT_TIP_STATE);
    }
    if (checkoutState === CHECKOUT_STATE.PAYMENT_TIP_STATE) {
      const total = countTotalMoney();
      updateCheckoutItem({ ...checkout, total });
      form.submit();
    }
  };

  const validateSubmit = (): boolean => {
    if (!checkout) {
      return false;
    }

    const validService =
      (checkout?.products != undefined && checkout?.products.length > 0) ||
      (checkout.amounts != undefined && checkout.amounts.length > 0);

    let validPayment = true;
    if (
      checkoutState === CHECKOUT_STATE.PAYMENT_TIP_STATE ||
      PAGE_TYPE == MENU_CHECKOUT.NEW_CHECKOUT_MENU
    ) {
      if (checkout?.payment_method_type === "SPLIT_PAYMENT") {
        validPayment =
          checkout?.payments != undefined &&
          checkout.payments.length > 1 &&
          checkout.payments[0].money != undefined &&
          checkout.payments[0].money > 0 &&
          checkout.payments[0].money < countTotalMoney() &&
          checkout.payments[1].money != undefined &&
          checkout.payments[1].money > 0 &&
          checkout.payments[1].money < countTotalMoney();
      } else {
        if (
          checkoutState === CHECKOUT_STATE.PAYMENT_TIP_STATE ||
          (PAGE_TYPE === MENU_CHECKOUT.NEW_CHECKOUT_MENU && size.width > 768)
        ) {
          validPayment = checkout?.payments != undefined;
        }
      }
    }

    return validService && validPayment;
  };

  return (
    <div className="flex flex-col">
      <div className="flex">
        <div className="flex-1">
          <div className="flex gap-1">
            <AppTypography className="text-neutral-200 text-[13px]">
              PAID:
            </AppTypography>
            <AppTypography className="font-bold text-neutral-100 text-[13px]">
              {formatCurrency(checkout?.paid || 0)}
            </AppTypography>
          </div>
          <div className="flex gap-1">
            <AppTypography className="text-neutral-200 text-[13px]">
              TIP:
            </AppTypography>
            <AppTypography className="font-bold text-neutral-100 text-[13px]">
              {formatCurrency(checkout?.tips || 0)}
            </AppTypography>
          </div>
        </div>
        <div className="flex flex-col justify-end">
          <AppTypography className="ml-auto text-neutral-200 text-[13px]">
            NEED TO PAY
          </AppTypography>
          <AppTypography className="ml-auto font-bold text-neutral-100 text-2xl">
            {formatCurrency(totalPrice || 0)}
          </AppTypography>
        </div>
      </div>

      <div className="flex gap-2 mt-3">
        <DeleteButton
          onClick={() => {
            setConsentModal({
              isOpen: true,
              type: "DELETE",
            });
          }}
          className="opacity-100 hover:opacity-50"
          hidden={PAGE_TYPE === MENU_CHECKOUT.NEW_CHECKOUT_MENU}
        />
        {/* </AppButton> */}
        <AppButton
          type="default"
          onClick={() => {
            handleCloseMainModal();
            setCanReset(false);
          }}
          className={twMerge(
            "!h-12 !p-0 flex flex-grow items-center justify-center !bg-white"
          )}
          disabled={!canReset}
        >
          {PAGE_TYPE === MENU_CHECKOUT.NEW_CHECKOUT_MENU ? "Cancel" : "Reset"}
        </AppButton>

        <AppButton
          type="primary"
          disabled={!validateSubmit()}
          onClick={() => {
            handleStateOfCheckout();
          }}
          className={twMerge(
            "!h-12 !p-0 flex flex-grow items-center justify-center"
          )}
        >
          Continue
        </AppButton>
      </div>
      <ConsentModal
        isOpen={consentModal.isOpen}
        type={consentModal.type}
        onCancel={() => {
          setConsentModal({ isOpen: false, type: undefined });
        }}
        isPending={isPending}
      />
    </div>
  );
};
