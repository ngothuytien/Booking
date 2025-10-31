"use client";
import { Dayjs } from "dayjs";
import { Dispatch, SetStateAction, createContext } from "react";
import { CheckoutItem } from "src/app/[locale]/checkout/models/Checkout";
import { ServerEvent } from "src/models/Scheduler";

interface ICheckoutContext {
  totalMoney: number;
  selectedDate: Dayjs;
  checkoutState: string;
  reservation: ServerEvent | undefined;
  checkout: Partial<CheckoutItem> | undefined;
  selectCheckouId: string | undefined;
  reveravtionSelectId: string | undefined;
  selectTab: string;
  PAGE_TYPE: string;
  canReset: boolean;
  isOpenDetail: boolean;
  isNotLoadingPage: boolean;
  transactionId: string;
  updateCheckoutItem: Dispatch<
    SetStateAction<Partial<CheckoutItem> | undefined>
  >;
  viewAppointment: (reservation: ServerEvent | undefined) => void;
  setCheckoutState: (state: string) => void;
  setTotalMoney: (total: number) => void;
  setSelectedCheckoutId: (id: string | undefined) => void;
  setReveravtionSelectId: (id: string | undefined) => void;
  resetDetailReservation: () => void;
  setSelectTab: (tab: string) => void;
  setPageType: (page: string) => void;
  setCanReset: (canRest: boolean) => void;
  setIsOpenDetail: (isOpen: boolean) => void;
  setIsNotLoadingPage: (notLoading: boolean) => void;
  setTransactionId: (transactionId: string) => void;
  resetTransactionData: () => void;
}

const CheckoutContext = createContext<ICheckoutContext | undefined>(undefined);

export default CheckoutContext;
