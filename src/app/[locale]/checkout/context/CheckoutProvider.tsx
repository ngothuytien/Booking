"use client";
import dayjs, { Dayjs } from "dayjs";
import { useSearchParams } from "next/navigation";
import {
  Dispatch,
  ReactNode,
  SetStateAction,
  useEffect,
  useMemo,
  useState,
} from "react";
import CheckoutContext from "src/app/[locale]/checkout/context/CheckoutContext";
import {
  CHECKOUT_STATE,
  CheckoutItem,
  MENU_CHECKOUT,
} from "src/app/[locale]/checkout/models/Checkout";
import CheckoutRepository from "src/app/[locale]/checkout/repositories/CheckoutRepository";
import ReservationRepository from "src/app/[locale]/checkout/repositories/ReservationRepository";
import { useWindowSize } from "src/hooks/useWindowSize";
import { ServerEvent } from "src/models/Scheduler";
interface CheckoutProviderProps {
  children?: ReactNode;
}

const CheckoutProvider = ({ children }: CheckoutProviderProps) => {
  const [checkout, setCheckout] = useState<Partial<CheckoutItem> | undefined>(
    undefined
  );
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [checkoutState, setCheckoutState] = useState(
    CHECKOUT_STATE.SELECT_CUSTOMER_SERVICE_STATE
  );
  const [totalMoney, setTotalMoney] = useState(0);
  const [selectCheckouId, setSelectedCheckoutId] = useState<string | undefined>(
    undefined
  );
  const [reservation, setReservation] = useState<ServerEvent | undefined>();
  const [reveravtionSelectId, setReveravtionSelectId] = useState<
    string | undefined
  >();
  const [selectTab, setSelectTab] = useState("today");
  const [PAGE_TYPE, setPageType] = useState(MENU_CHECKOUT.TO_BE_CHARGE_MENU);
  const [canReset, setCanReset] = useState(false);
  const [isInit, setIsInit] = useState(true);
  const [isOpenDetail, setIsOpenDetail] = useState(false);
  const [isNotLoadingPage, setIsNotLoadingPage] = useState(true);
  const [transactionId, setTransactionId] = useState("");
  const [backupCheckoutData, setBackupCheckoutData] = useState<
    Partial<CheckoutItem> | undefined
  >(undefined);

  const viewAppointment = (reservation: ServerEvent | undefined) => {
    setCanReset(false);
    setReservation(reservation);
    setIsInit(true);
  };

  const updateCheckoutItem: Dispatch<
    SetStateAction<Partial<CheckoutItem> | undefined>
  > = (checkoutItem) => {
    if (!isInit) {
      setCanReset(true);
    }
    setIsInit(false);
    setCheckout(checkoutItem);
  };

  const resetDetailReservation = () => {
    setReveravtionSelectId(undefined);
    viewAppointment(undefined);
    setCheckoutState(CHECKOUT_STATE.SELECT_CUSTOMER_SERVICE_STATE);
  };

  const resetTransactionData = () => {
    if (backupCheckoutData) {
      return updateCheckoutItem(backupCheckoutData);
    }

    return updateCheckoutItem(undefined);
  };

  const searchParams = useSearchParams();
  const size = useWindowSize();
  useEffect(() => {
    if (searchParams.has("reservationId")) {
      if (size.width > 768) {
        setCheckoutState(CHECKOUT_STATE.PAYMENT_TIP_STATE);
      } else {
        setCheckoutState(CHECKOUT_STATE.SELECT_CUSTOMER_SERVICE_STATE);
      }
      setIsOpenDetail(true);
      setIsNotLoadingPage(false);
      setTransactionId(searchParams.get("reservationId") || "");
      setPageType(MENU_CHECKOUT.UPDATE_RESERVATION);
      CheckoutRepository.getOne(searchParams.get("reservationId") || "")
        .then((res) => {
          return res.json();
        })
        .then((data) => {
          if (data.data) {
            const transaction = {
              party_id: data.data.party_id,
              location_id: data.data.location_id,
              location: data.data.location,
              start_time: data.data.start_time,
              end_time: data.data.end_time,
              booking_id: data.data.booking_id,
              reservation_id: data.data.reservation_id,
              customer: data.data.customer,
              products: data.data.products,
              total_products: data.data.total_products,
              time_submit: data.data.time_submit,
              tips: data.data.tips || 0,
              tipType: data.data.tipType,
              discount: data.data.discount,
              payment_method: data.data.payment_method,
              payment_method_type: data.data.payment_method,
              payments: data.data.payments,
              total: data.data.total,
              amounts: data.data.amounts,
              paid: data.data.paid || 0,
              ref: data?.data?.ref || undefined,
            };
            updateCheckoutItem(transaction);
            setSelectedCheckoutId(data.data.id);
            setIsNotLoadingPage(true);
            setBackupCheckoutData(transaction);
          }
        });
    }
  }, [searchParams.has("reservationId")]);

  useMemo(() => {
    if (searchParams.has("bookingId")) {
      if (size.width > 768) {
        setCheckoutState(CHECKOUT_STATE.PAYMENT_TIP_STATE);
      } else {
        setCheckoutState(CHECKOUT_STATE.SELECT_CUSTOMER_SERVICE_STATE);
      }
      setReveravtionSelectId(searchParams.get("bookingId") || undefined);
      setIsOpenDetail(false);
      viewAppointment(undefined);
      setIsNotLoadingPage(false);

      ReservationRepository.getOne(searchParams.get("bookingId") || "")
        .then((res) => {
          return res.json();
        })
        .then((data) => {
          if (data) {
            viewAppointment(data);
            setPageType(MENU_CHECKOUT.TO_BE_CHARGE_MENU);
            setIsNotLoadingPage(true);
            const startTime = dayjs().startOf("days").valueOf();
            if (startTime > data.start_time) {
              setSelectTab("past");
            }
          }
        });
    }
  }, [searchParams.has("bookingId")]);

  return (
    <CheckoutContext.Provider
      value={{
        checkout,
        selectTab,
        totalMoney,
        reservation,
        selectedDate,
        checkoutState,
        selectCheckouId,
        reveravtionSelectId,
        PAGE_TYPE,
        canReset,
        isOpenDetail,
        isNotLoadingPage,
        transactionId,
        setTotalMoney,
        setSelectTab,
        viewAppointment,
        setCheckoutState,
        updateCheckoutItem,
        setSelectedCheckoutId,
        setReveravtionSelectId,
        resetDetailReservation,
        setPageType,
        setCanReset,
        setIsOpenDetail,
        setIsNotLoadingPage,
        setTransactionId,
        resetTransactionData,
      }}
    >
      {children}
    </CheckoutContext.Provider>
  );
};

export default CheckoutProvider;
