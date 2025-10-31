"use client";

import { LeftOutlined } from "@ant-design/icons";
import { DefaultOptionType } from "antd/es/select";
import classNames from "classnames";
import { useEffect, useMemo, useState } from "react";
import useCheckout from "src/app/[locale]/checkout/context/useCheckout";
import {
  CHECKOUT_STATE,
  MENU_CHECKOUT,
} from "src/app/[locale]/checkout/models/Checkout";
import {
  PaymentMethod,
  Tip,
  initPaymentMethods,
  initTips,
} from "src/app/[locale]/checkout/models/CheckoutPayment";
import AppButton from "src/components/base/AppButton";
import AppForm, { AppFormItem } from "src/components/base/AppForm";
import AppInputCurrency from "src/components/base/AppInputCurrency";
import AppInputNumber from "src/components/base/AppInputNumber";
import AppModal from "src/components/base/AppModal";
import AppSelect from "src/components/base/AppSelect";
import AppTypography from "src/components/base/AppTypography";
import { twMerge } from "tailwind-merge";

export const PaymentAndTip = ({ isChange }: { isChange?: any }) => {
  const tips: Array<Tip> = initTips();
  const methods: Array<PaymentMethod> = initPaymentMethods();
  const { checkout, PAGE_TYPE, setCheckoutState } = useCheckout();

  return (
    <div className="w-full">
      <div className="text-center">
        {PAGE_TYPE === MENU_CHECKOUT.TO_BE_CHARGE_MENU && (
          <div className="hidden md:inline-block text-left mt-[-4px] pb-9 w-[342px] xl:w-[445px]">
            <div className={classNames("flex items-center bg-white")}>
              <LeftOutlined
                className={classNames("text-xl cursor-pointer")}
                onClick={() =>
                  setCheckoutState(CHECKOUT_STATE.SELECT_CUSTOMER_SERVICE_STATE)
                }
              />
              <div className="text-lg font-bold leading-7 pl-5">
                Payment Method & Tip
              </div>
            </div>
          </div>
        )}
        <br />
        <div className="overflow-auto no-scrollbar h-[calc(100dvh-220px)] sm:h-[100%]">
          <div className="font-bold pb-7 inline-block">
            <TipsView items={tips} isChange={isChange} />
          </div>
          <br />
          <div className="font-bold pb-7 inline-block">
            <PaymentMethodsView items={methods} isChange={isChange} />
          </div>
          <br />
          {checkout?.payment_method_type === "SPLIT_PAYMENT" && (
            <div className="font-bold inline-block">
              <SplitPaymentView />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/** Tips [Start] */
export interface TipsViewProps {
  items: Array<Tip>;
  isChange: any;
}
export const TipsView = ({ items, isChange }: TipsViewProps) => {
  const { checkout, totalMoney, updateCheckoutItem, setTotalMoney } =
    useCheckout();
  const [selected, setSelected] = useState<number>(() => {
    if (checkout && checkout.tipType) {
      return items.findIndex((item) => item.type === checkout.tipType);
    }
    if (checkout && !checkout.tipType && checkout.tips && checkout.tips != 0) {
      const index = items.findIndex((item) => item.amount === checkout.tips);
      return index >= 0 ? index : items.length - 1;
    }
    return 0;
  });
  const [isOpenCustomTip, setOpenCustomTip] = useState(false);
  const [validForm, isValidForm] = useState(false);
  const [addCustomTipForm] = AppForm.useForm();

  useEffect(() => {
    if (checkout && checkout.tipType) {
      const index = items.findIndex((item) => item.type === checkout.tipType);
      return setSelected(index);
    }
    if (checkout && !checkout.tipType && checkout.tips && checkout.tips != 0) {
      let index = items.findIndex((item) => item.amount === checkout.tips);
      index = index >= 0 ? index : items.length - 1;
      return setSelected(index);
    }
    setSelected(0);
  }, [isChange, checkout]);

  const handleTipSelected = (selected: number) => {
    const itemSelected = items[selected];
    if (itemSelected.label === "Custom") {
      setOpenCustomTip(true);
      return;
    }
    setSelected(selected);
    setTotalMoney(totalMoney + itemSelected.amount);
    updateCheckoutItem({
      ...checkout,
      tips: itemSelected.amount,
      tipType: itemSelected.type,
    });
  };

  const handleCustomTipAdd = (tips: number) => {
    const customIndex = items.findIndex((item) => item.label == "Custom");
    if (customIndex) {
      setSelected(customIndex);
      setTotalMoney(totalMoney + tips);
      updateCheckoutItem({
        ...checkout,
        tips,
        tipType: items[customIndex].type,
      });
    }
    setOpenCustomTip(false);
  };

  return (
    <div>
      <div className="text-left pb-2 color-[#011638] text-[15px]">Tip</div>
      <div className="flex flex-1 gap-2">
        {items &&
          items.map((tip, index) => (
            <TipView
              key={index}
              item={tip}
              tipKey={index}
              selected={selected}
              handleTipSelected={handleTipSelected}
            />
          ))}
      </div>
      <AppModal
        open={isOpenCustomTip}
        onCancel={() => setOpenCustomTip(false)}
        closable={false}
        footer={null}
        centered
        bodyStyle={{ padding: 0 }}
        width={400}
        destroyOnClose
        mobileStyle="bottom"
      >
        <div className="flex flex-col">
          <AppTypography className="text-2xl font-bold leading-8">
            Custom tips amount
          </AppTypography>
          <AppForm
            layout="vertical"
            form={addCustomTipForm}
            name="addCustomTipForm"
            className="pt-4"
            preserve={false}
            onKeyDown={(evt) => {
              if (evt.key == "Enter" && validForm) {
                const { customeTipAmount } = addCustomTipForm.getFieldsValue();
                handleCustomTipAdd(customeTipAmount);
              }
            }}
          >
            <AppFormItem name="customeTipAmount">
              <AppInputNumber
                type="number"
                name="customTip"
                onKeyDown={(evt) =>
                  ["e", "E", "+", "-"].includes(evt.key) && evt.preventDefault()
                }
                placeholder="Enter the tip amount"
                precision={2}
                className="font-bold font-bold"
              />
            </AppFormItem>
            <AppFormItem shouldUpdate>
              {({ getFieldsValue }) => {
                const { customeTipAmount } = getFieldsValue();
                const formIsComplete =
                  customeTipAmount == undefined || customeTipAmount <= 0;
                isValidForm(!formIsComplete);
                return (
                  <div className="w-full pt-5 flex">
                    <AppButton
                      type="default"
                      onClick={() => {
                        setOpenCustomTip(false);
                      }}
                      className={twMerge(
                        "!h-12 !p-0 flex-1 flex-grow items-center justify-center !bg-white w-3/6 mr-1"
                      )}
                    >
                      Cancel
                    </AppButton>

                    <AppButton
                      type="primary"
                      onClick={() => {
                        handleCustomTipAdd(customeTipAmount);
                      }}
                      className={twMerge(
                        "!h-12 !p-0 flex-1 flex-grow items-center justify-center w-3/6 ml-1"
                      )}
                      disabled={formIsComplete}
                    >
                      Ok
                    </AppButton>
                  </div>
                );
              }}
            </AppFormItem>
          </AppForm>
        </div>
      </AppModal>
    </div>
  );
};

export interface TipViewProps {
  item: Tip;
  tipKey: number;
  selected: number | undefined;
  handleTipSelected: (seleted: number) => void;
}
export const TipView = ({
  item,
  tipKey,
  selected,
  handleTipSelected,
}: TipViewProps) => {
  const borderWidth = item.isSelected ? "border-2" : "border";

  return (
    <div
      className={classNames(
        borderWidth,
        "w-[80px] xl:w-[105px] h-[58px] rounded-[8px]",
        "cursor-pointer hover:border-[#4A8854] hover:border-2 hover:border-2 hover:text-[#4A8854]",
        "content-center px-[12px] py-[8px]",
        (selected == tipKey && "border-2 border-[#4A8854] text-[#4A8854]") ||
          "border-[#E6E8EB]"
      )}
      onClick={() => handleTipSelected(tipKey)}
    >
      <div className="text-center">{item.amountDisplay}</div>
      <div
        className={classNames(
          "text-center text-[12px]",
          selected == tipKey && "text-[#4A8854]"
        )}
      >
        {item.label}
      </div>
    </div>
  );
};
/** Tips [End] */

/** PaymentMethod [Start] */
export const PaymentMethodsView = ({
  items: paymentMethods,
  isChange,
}: {
  items: Array<PaymentMethod>;
  isChange: any;
}) => {
  const [selected, setSelected] = useState<number | undefined>(undefined);
  const { checkout, updateCheckoutItem, totalMoney } = useCheckout();

  useEffect(() => {
    if (checkout && checkout.payment_method) {
      const index = paymentMethods.findIndex(
        (method) => method.type == checkout.payment_method
      );
      return setSelected(index);
    }
  }, [isChange, checkout]);

  const handlePaymentMethodClick = (selected: number) => {
    setSelected(selected);
    const selectedPayment = paymentMethods[selected];
    if (selectedPayment.type !== "SPLIT_PAYMENT") {
      const payments = [
        {
          method: selectedPayment.label,
          money: totalMoney,
        },
      ];
      return updateCheckoutItem({
        ...checkout,
        payment_method: selectedPayment.type,
        payment_method_type: selectedPayment.type,
        payments,
      });
    }
    return updateCheckoutItem({
      ...checkout,
      payment_method: selectedPayment.type,
      payment_method_type: selectedPayment.type,
    });
  };

  return (
    <div className="text-center w-[342px] xl:w-[445px]">
      <div className="pb-2 color-[#011638] text-[15px] text-left">
        Payment Method
      </div>
      <div className="flex flex-wrap gap-2">
        {paymentMethods &&
          paymentMethods.map((paymentMethod, index) => {
            return (
              <div className="border-0 mb-2" key={index}>
                <PaymentMethodView
                  item={paymentMethod}
                  clickHandle={handlePaymentMethodClick}
                  itemKey={index}
                  selected={selected}
                />
              </div>
            );
          })}
      </div>
    </div>
  );
};

export interface PaymentMethodViewProps {
  item: PaymentMethod;
  clickHandle: (selected: number) => void;
  itemKey: number;
  selected: number | undefined;
}
export const PaymentMethodView = ({
  item,
  clickHandle,
  itemKey,
  selected,
}: PaymentMethodViewProps) => {
  const iconColor = item.isSelected ? "#4A8854" : "#E6E8EB";
  return (
    <div
      className={classNames(
        "w-[167px] xl:w-[218.5px] h-[94px] rounded-[8px] cursor-pointer px-[20px] py-[12px] content-center",
        "hover:border-[#4A8854] hover:border-2 hover:text-[#4A8854]",
        (selected == itemKey && "border-2 border-[#4A8854] text-[#4A8854]") ||
          "border-[#E6E8EB] border"
      )}
      onClick={() => clickHandle(itemKey)}
    >
      <item.icon color={iconColor} />
      <div
        className={classNames(
          "text-[14px]",
          selected == itemKey && "text-[#4A8854]"
        )}
      >
        {item.label}
      </div>
    </div>
  );
};

export const SplitPaymentView = () => {
  const paymentType: DefaultOptionType[] = [
    "Card",
    "Cash",
    "Bank Transfer",
  ].map((type) => ({
    value: type.toUpperCase().replace(/\s+/g, "_"),
    label: `${type}`,
  }));

  const { checkout, totalMoney, updateCheckoutItem } = useCheckout();
  const [amount1, setAmount1] = useState<any>(() => {
    return checkout?.payments?.[0]?.money || (totalMoney || 0) / 2;
  });
  const [amount1Type, setAmount1Type] = useState(() => {
    if (
      checkout?.payment_method == "SPLIT_PAYMENT" &&
      checkout?.payments?.[1]?.method
    ) {
      return checkout?.payments?.[0]?.method || "CASH";
    }
    return "Cash";
  });
  const [amount2, setAmount2] = useState<any>(() => {
    return checkout?.payments?.[1]?.money || (totalMoney || 0) / 2;
  });
  const [amount2Type, setAmount2Type] = useState(() => {
    if (checkout?.payment_method == "SPLIT_PAYMENT") {
      return checkout?.payments?.[1]?.method || "CASH";
    }
    return "Cash";
  });

  useMemo(() => {
    const payments = [
      {
        money: amount1,
        method: amount1Type,
      },
      {
        money: amount2,
        method: amount2Type,
      },
    ];

    updateCheckoutItem({ ...checkout, payments });
  }, [amount1, amount2, amount1Type, amount2Type]);

  useMemo(() => {
    if (amount1 + amount2 != totalMoney) {
      setAmount1((totalMoney || 0) / 2);
      setAmount2((totalMoney || 0) / 2);
    }
  }, [totalMoney]);

  return (
    <div className="text-left">
      <div className="pb-2 color-[#011638] text-[15px]">Split Payment</div>
      <div className="flex flex-1 gap-2">
        <div className="w-[167px] xl:w-[218.5px] ">
          <span className="text-[#4D5C74] font-normal">Amount</span>
          <AppInputCurrency
            className={classNames(
              "font-bold",
              (amount1 >= totalMoney || amount1 <= 0) &&
                "border-[red] border-[2px]"
            )}
            onChange={(e) => {
              setAmount1(e);
              setAmount2(totalMoney - Number(e || 0));
            }}
            onKeyDown={(evt) =>
              ["e", "E", "+", "-"].includes(evt.key) && evt.preventDefault()
            }
            type="number"
            value={amount1}
          />
        </div>
        <div className="w-[167px] xl:w-[218.5px]">
          <span className="text-[#4D5C74] font-normal">Payment method</span>
          <AppSelect
            options={paymentType}
            onChange={(e) => setAmount1Type(e)}
            defaultValue={amount1Type}
            className="w-[167px] xl:w-[218.5px]"
          />
        </div>
      </div>
      <br />
      <div className="flex flex-1 gap-2">
        <div className="w-[167px] xl:w-[218.5px]">
          <span className="text-[#4D5C74] font-normal">Amount</span>
          <AppInputCurrency
            className={classNames(
              "font-bold",
              (amount2 >= totalMoney || amount2 <= 0) &&
                "border-[red] border-[2px]"
            )}
            onChange={(e) => {
              setAmount2(e);
              setAmount1(totalMoney - Number(e || 0));
            }}
            onKeyDown={(evt) =>
              ["e", "E", "+", "-"].includes(evt.key) && evt.preventDefault()
            }
            type="number"
            value={amount2}
          />
        </div>
        <div className="w-[167px] xl:w-[218.5px]">
          <span className="text-[#4D5C74] font-normal">Payment method</span>
          <AppSelect
            options={paymentType}
            onChange={(e) => setAmount2Type(e)}
            defaultValue={amount2Type}
            className="w-[167px] xl:w-[218.5px]"
          />
        </div>
      </div>
    </div>
  );
};
/** PaymentMethod [End] */
