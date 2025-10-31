"use client";

import { VerticalScrollBar } from "@ez-kits/scrollbar-react";
import classNames from "classnames";
import { useMemo, useRef } from "react";
import { CheckoutItem } from "src/app/[locale]/checkout/models/Checkout";
import {
  BankIcon,
  CardIcon,
  CashIcon,
  SplitPayIcon,
} from "src/components/icons/PaymentMethodIcons";
import { formatCurrency } from "src/utilities/number";

interface TransactionsDetailProps {
  date: number;
  itemReceipt: CheckoutItem | undefined;
  selectIdDetail: string;
  setItemReceipt: (item: CheckoutItem | undefined) => void;
  setIsOpenReceipt: (isOpen: boolean) => void;
  setSelectIdDetail: (id: string) => void;
  listTransaction: CheckoutItem[] | null | undefined;
}

const TransactionsDetail = ({
  date,
  itemReceipt,
  selectIdDetail,
  setItemReceipt,
  setIsOpenReceipt,
  setSelectIdDetail,
  listTransaction: transactionsList,
}: TransactionsDetailProps) => {
  const transactionListRef = useRef<HTMLDivElement>(null);

  useMemo(() => {
    setItemReceipt(undefined);
    setIsOpenReceipt(false);
    setSelectIdDetail("");
  }, [date]);

  useMemo(() => {
    if (!itemReceipt) {
      setSelectIdDetail("");
    }
  }, [itemReceipt]);

  const convertDate = (date: number) => {
    const newDate = new Date(date);
    return `${newDate.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
    })}, ${newDate.toLocaleDateString("en-US", {
      year: "numeric",
    })} - ${newDate.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "numeric",
      hour12: false,
    })}
    `;
  };

  const getTypeAndStaffInfo = (
    isAppointment: boolean,
    products: Array<any>
  ) => {
    let result = isAppointment ? "Appointment · " : "New checkout · ";
    let staffNames = [];

    for (let i = 0; i < products.length; i++) {
      if (staffNames.length >= 3) {
        break;
      }
      let name = products[i].staff_name || "Anyone";
      if (staffNames.indexOf(name) >= 0) {
        continue;
      }
      if (staffNames.length > 1) {
        staffNames.push("...");
        break;
      }
      staffNames.push(name);
    }
    return result + staffNames.join(", ");
  };

  return (
    <div
      className="md:px-4 overflow-auto no-scrollbar md:h-[calc(100vh-130px)] h-[90vh]"
      ref={transactionListRef}
    >
      <VerticalScrollBar
        container={transactionListRef}
        className="w-2 rounded bg-neutral-400 hidden md:block"
      />
      {transactionsList &&
        transactionsList.length > 0 &&
        transactionsList.map((transaction, index) => (
          <div
            key={transaction.id}
            className={classNames(
              selectIdDetail == transaction.id && "bg-[#EDF3EE]",
              index < transactionsList.length - 1 &&
                "border-b border-[#E6E8EB]",
              "py-3 flex flex-row justify-between gap-3 items-center cursor-pointer"
            )}
            onClick={() => {
              setItemReceipt(transaction);
              setIsOpenReceipt(true);
              setSelectIdDetail(transaction.id || "");
            }}
          >
            <div className="h-[36px] w-[36px] text-[#99A2AF] bg-[#F5F5F5] rounded-full flex justify-center">
              {transaction.payment_method === "CASH" && (
                <CashIcon className="w-[17px]" />
              )}
              {transaction.payment_method === "CARD" && (
                <CardIcon className="w-[17px]" />
              )}
              {transaction.payment_method === "BANK_TRANSFER" && (
                <BankIcon className="w-[17px]" />
              )}
              {transaction.payment_method === "SPLIT_PAYMENT" && (
                <SplitPayIcon className="w-[17px]" />
              )}
            </div>
            <div className="w-[214px]">
              <div className="text-neutral-100 text-sm">
                {convertDate(transaction.time_submit || 0)}
              </div>
              <div className="text-neutral-300">
                {getTypeAndStaffInfo(
                  transaction.reservation_id != null,
                  transaction.products || []
                )}
              </div>
            </div>
            <div className="w-[39px] h-[20px] rounded-[20px] bg-[#EDF3EE] px-[6px] flex flex-row justify-center items-center">
              <div className="text-[#4A8854] text-[11px] font-bold flex justify-center">
                PAID
              </div>
            </div>
            <div className="w-[70px] font-bold text-[#011638] text-[15px] text-right">
              {formatCurrency(transaction.total || 0)}
            </div>
          </div>
        ))}
    </div>
  );
};

export default TransactionsDetail;
