"use client";

import { useRouter } from "next-intl/client";
import AppButton from "src/components/base/AppButton";
import CheckCircleFilled from "src/components/icons/CheckCircleFilled";
import { twMerge } from "tailwind-merge";

const CheckoutComplete = ({
  handleOpenReceipt,
}: {
  handleOpenReceipt: (open: boolean) => void;
}) => {
  const router = useRouter();

  return (
    <div className="h-full ">
      <div className="h-[80%] md:h-full flex flex-col justify-center text-center">
        <div className="w-[48px] h-[48px] mr-auto ml-auto">
          <CheckCircleFilled color="#4A8854" />
        </div>
        <div className="pt-[20px] font-bold text-lg">Checkout Completed!</div>
        <div className="mr-auto ml-auto pt-[30px] hidden md:block">
          <AppButton
            type="primary"
            className={twMerge(
              "w-[300px] h-[49px] p-[12x] flex flex-grow items-center justify-center"
            )}
            onClick={() => {
              window.location.href = "/appointment";
            }}
          >
            Go to Calendar
          </AppButton>
        </div>
      </div>
      <div className="h-[25%] md:hidden flex flex-col justify-center text-center">
        <div className="mr-auto ml-auto pt-[30px] w-full px-4">
          <AppButton
            type="primary"
            className={twMerge(
              "w-full h-[49px] p-[12x] flex flex-grow items-center justify-center"
            )}
            onClick={() => {
              window.location.href = "/appointment";
            }}
          >
            Go to Calendar
          </AppButton>
        </div>
        <div className="mr-auto ml-auto pt-2 w-full flex gap-1 px-4">
          <AppButton
            className={twMerge(
              "w-[50%] h-[49px] p-[12x] flex flex-grow items-center justify-center"
            )}
            onClick={() => {
              handleOpenReceipt(true);
            }}
          >
            View Receipt
          </AppButton>
          <AppButton
            className={twMerge(
              "w-[50%] h-[49px] p-[12x] flex flex-grow items-center justify-center"
            )}
            onClick={() => {
              window.location.href = "/checkout";
            }}
          >
            To be charged
          </AppButton>
        </div>
      </div>
    </div>
  );
};

export default CheckoutComplete;
