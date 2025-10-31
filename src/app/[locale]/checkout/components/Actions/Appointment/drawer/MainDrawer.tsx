import { LeftOutlined } from "@ant-design/icons";
import classNames from "classnames";
import dayjs from "dayjs";
import { useRouter } from "next-intl/client";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";
import {
  getLocationAvailableDate,
  getLocationAvailableTimes,
} from "src/app/[locale]/appointment/utilities/locationOpenDateTime";
import { CustomerWithActions } from "src/app/[locale]/checkout/components/Actions/common/customerWithActions";
import { MainFooter } from "src/app/[locale]/checkout/components/Actions/common/footer";
import { ServiceList } from "src/app/[locale]/checkout/components/Actions/common/mainModalServicesList";
import { PaymentAndTip } from "src/app/[locale]/checkout/components/Checkout/PaymentAndTip";
import useCheckout from "src/app/[locale]/checkout/context/useCheckout";
import {
  CHECKOUT_STATE,
  MENU_CHECKOUT,
} from "src/app/[locale]/checkout/models/Checkout";
import AppDrawer from "src/components/base/AppDrawer";
import AppForm, { AppFormItem } from "src/components/base/AppForm";
import AppTypography from "src/components/base/AppTypography";
import useLocation from "src/hooks/useLocation";
import { useWindowSize } from "src/hooks/useWindowSize";
import { ServerEvent } from "src/models/Scheduler";
import { twMerge } from "tailwind-merge";
import { styled } from "twin.macro";

const VerticalScrollBar = dynamic(
  () =>
    import("@ez-kits/scrollbar-react").then(({ VerticalScrollBar }) => ({
      default: VerticalScrollBar,
    })),
  { ssr: false }
);

export const MainDrawer = ({
  isDrawerOpen,
  reservation,
  amountIndex,
  isClientDrawerOpen,
  isServiceDrawerOpen,
  openClientDrawer,
  openServiceDrawer,
  setAmountIndex,
  setSelectedMenu,
}: {
  isDrawerOpen: boolean;
  reservation?: ServerEvent;
  amountIndex: number | undefined;
  isClientDrawerOpen: boolean | undefined;
  isServiceDrawerOpen: boolean | false;
  openClientDrawer: (value: boolean) => void;
  openServiceDrawer: (index?: number) => void;
  setAmountIndex: (index?: number | undefined) => void;
  setSelectedMenu: (menu: string | undefined) => void;
}) => {
  const size = useWindowSize();
  const {
    checkout,
    selectedDate,
    checkoutState,
    PAGE_TYPE,
    totalMoney,
    viewAppointment,
    setCheckoutState,
    updateCheckoutItem,
    setIsOpenDetail,
    resetTransactionData,
    setReveravtionSelectId,
    setIsNotLoadingPage,
  } = useCheckout();
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleCloseMainModal = () => {
    viewAppointment?.(undefined);
    if (
      PAGE_TYPE === MENU_CHECKOUT.NEW_CHECKOUT_MENU ||
      PAGE_TYPE === MENU_CHECKOUT.UPDATE_RESERVATION
    ) {
      setSelectedMenu(MENU_CHECKOUT.TO_BE_CHARGE_MENU);
    }
    if (PAGE_TYPE === MENU_CHECKOUT.UPDATE_RESERVATION) {
      setIsOpenDetail(false);
    }
    if (size.width < 768) {
      if (searchParams.has("bookingId")) {
        setIsNotLoadingPage(false);
        router.push(
          "/appointment?viewAppointmentId=" + searchParams.get("bookingId")
        );
      } else {
        router.push("/checkout");
      }
      setReveravtionSelectId(undefined);
    }
  };

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [form] = AppForm.useForm();

  const { currentLocation } = useLocation();

  const handleOpenClientDrawer = () => {
    openClientDrawer(true);
  };

  const handleOpenServiceDrawer = (index?: number) => {
    return openServiceDrawer(index);
  };

  const defaultDate = useMemo(() => {
    if (currentLocation) {
      return getLocationAvailableDate(currentLocation, selectedDate);
    }
  }, [currentLocation, selectedDate]);

  const defaultTime = useMemo(() => {
    if (currentLocation) {
      const { startTime, endTime } = getLocationAvailableTimes(
        currentLocation,
        selectedDate
      );

      return {
        startTime: dayjs(startTime).format("HH:mm"),
        endTime: dayjs(endTime).format("HH:mm"),
      };
    }
  }, [currentLocation, selectedDate]);

  const initDetailReservation = () => {
    if (reservation) {
      const frmValue = {
        code: reservation?.code,
        customer: {
          name: reservation?.customer?.full_name || "Walk-in Client",
          phone: reservation?.customer?.contact?.phone_number?.replace(
            "+44",
            "0"
          ),
          id: reservation?.customer?.id,
          email: reservation?.customer?.contact?.email,
        },
        status: reservation?.status,
        date: reservation?.start_time
          ? dayjs(reservation?.start_time)
          : defaultDate,
        startTime: reservation?.start_time
          ? `${dayjs(reservation?.start_time).format("HH:mm")}`
          : defaultTime?.startTime,
        endTime: reservation?.end_time
          ? `${dayjs(reservation?.end_time).format("HH:mm")}`
          : defaultTime?.endTime,
        services: reservation?.products
          ?.sort((a, b) => (a?.start_time || 0) - (b?.start_time || 0))
          ?.map((product) => {
            return {
              startTime: `${dayjs(product?.start_time).format("HH")}:${dayjs(
                product?.start_time
              ).format("mm")}`,
              endTime: `${dayjs(product?.end_time).format("HH")}:${dayjs(
                product?.end_time
              ).format("mm")}`,
              requestedByClient: product?.request_by_client,
              service: {
                id: product?.id,
                name: product?.name,
                color: product?.color,
                duration: product?.duration_in_minutes,
                price: product?.price,
                staff_name: product?.staff_name,
                staff_id: product?.staff_id,
              },
              staff: product?.staff_name || "Anyone",
              fullStaff: {
                id: product?.staff_id,
                name: product?.staff_name,
              },
              ref: product.ref,
            };
          }),
        amounts: [],
      };
      return form.setFieldsValue(frmValue);
    }
  };

  const initForNewCheckout = () => {
    if (
      (PAGE_TYPE === MENU_CHECKOUT.NEW_CHECKOUT_MENU ||
        MENU_CHECKOUT.UPDATE_RESERVATION) &&
      checkout
    ) {
      const frmValue = {
        party_id: checkout.party_id,
        location_id: checkout.location_id,
        customer: !checkout?.customer
          ? undefined
          : {
              name: checkout?.customer?.full_name || "Walk-in Client",
              phone: checkout?.customer?.contact?.phone_number,
              id: checkout?.customer?.id,
              email: checkout?.customer?.contact?.email,
            },
        date: defaultDate,
        services: checkout?.products
          ?.sort((a, b) => (a?.start_time || 0) - (b?.start_time || 0))
          ?.map((product) => {
            return {
              startTime: `${dayjs(product?.start_time).format("HH")}:${dayjs(
                product?.start_time
              ).format("mm")}`,
              endTime: `${dayjs(product?.end_time).format("HH")}:${dayjs(
                product?.end_time
              ).format("mm")}`,
              requestedByClient: product?.request_by_client,
              service: {
                id: product?.id,
                name: product?.name,
                color: product?.color,
                duration: product?.duration_in_minutes || product?.duration,
                price: product?.price,
                staff_name: product?.staff_name,
                staff_id: product?.staff_id,
              },
              staff: product?.staff_name || "Anyone",
              fullStaff: {
                id: product?.staff_id,
                name: product?.staff_name,
              },
              ref: product.ref,
            };
          }),
        amounts: checkout?.amounts || [],
      };
      return form.setFieldsValue(frmValue);
    }

    return form.resetFields();
  };

  const initDrafCheckout = () => {
    if (reservation) {
      let draft = {
        party_id: reservation.party_id,
        location_id: reservation.location_id,
        location: {
          name: currentLocation?.name,
          address: currentLocation?.address,
        },
        reservation_id: reservation?.id,
        booking_id: reservation?.code,
        customer: reservation?.customer,
        start_time: reservation?.start_time,
        end_time: reservation?.end_time,
        products: reservation?.products?.map((product) => {
          return {
            id: product?.id,
            name: product?.name,
            duration: product?.duration_in_minutes,
            price_type: product?.price_type || null,
            price_unit: product?.price_unit || null,
            price: product?.price,
            staff_id: product?.staff_id,
            staff_name: product?.staff_name,
            request_by_client: product?.request_by_client,
            start_time: product?.start_time,
            end_time: product?.end_time,
            ref: product?.ref,
            color: product?.color,
          };
        }),
        total_products: reservation?.products?.length || 0,
        tips: reservation?.payment_data?.tip || 0,
        total:
          reservation?.products?.reduce((total, product) => {
            return total + (product?.price || 0);
          }, 0) || 0,
        discount: 0,
        paid: reservation?.payment_data?.deposit || 0,
        ref: reservation?.ref,
      };
      updateCheckoutItem(draft);
    }
  };

  useEffect(() => {
    if (PAGE_TYPE === MENU_CHECKOUT.NEW_CHECKOUT_MENU) {
      form.resetFields();
    }
  }, [PAGE_TYPE]);

  useEffect(() => {
    initDetailReservation();
    initDrafCheckout();
  }, [reservation]);

  useEffect(() => {
    if (
      PAGE_TYPE === MENU_CHECKOUT.NEW_CHECKOUT_MENU ||
      PAGE_TYPE === MENU_CHECKOUT.UPDATE_RESERVATION
    ) {
      initForNewCheckout();
    }
  }, [checkout]);

  const handleResetMainModal = () => {
    form.resetFields();
    if (reservation) {
      initDetailReservation();
      initDrafCheckout();
    } else {
      resetTransactionData();
    }

    if (size.width < 768 && checkoutState == CHECKOUT_STATE.PAYMENT_TIP_STATE) {
      setCheckoutState(CHECKOUT_STATE.SELECT_CUSTOMER_SERVICE_STATE);
    }

    if (PAGE_TYPE === MENU_CHECKOUT.NEW_CHECKOUT_MENU) {
      setSelectedMenu(MENU_CHECKOUT.TO_BE_CHARGE_MENU);
    }
  };

  return (
    <>
      <StyledDrawer
        open={isDrawerOpen}
        onClose={handleCloseMainModal}
        footer={
          <MainFooter form={form} handleCloseMainModal={handleResetMainModal} />
        }
        title={
          <div
            className={classNames(
              "flex items-center bg-white",
              size.width > 768 && "hidden"
            )}
          >
            <LeftOutlined
              className={classNames("text-xl cursor-pointer")}
              onClick={handleCloseMainModal}
            />
            <div className="text-lg font-bold leading-7 pl-5">
              {reservation || PAGE_TYPE === MENU_CHECKOUT.UPDATE_RESERVATION
                ? "To Be Charged"
                : "New Checkout"}
            </div>
          </div>
        }
        closeIcon={null}
        headerStyle={{
          paddingTop: "10px",
        }}
        className="[&_.ant-drawer-body]:relative [&_.ant-drawer-body]:overflow-visible"
        mask={
          PAGE_TYPE === MENU_CHECKOUT.NEW_CHECKOUT_MENU &&
          (totalMoney || 0) <= 0 &&
          !isClientDrawerOpen &&
          !isServiceDrawerOpen
        }
        maskStyle={{
          left: size.width > 1200 ? "364px" : "294px",
        }}
        maskClosable={false}
        closable={false}
        contentWrapperStyle={{
          transition: "0s",
        }}
        rootClassName="ant-drawer-checkout"
      >
        <AppForm
          name="mainForm"
          layout="vertical"
          form={form}
          initialValues={{
            date: defaultDate,
            startTime: defaultTime?.startTime,
            endTime: defaultTime?.endTime,
            customer: {},
            services: [],
          }}
          className={twMerge(
            "absolute left-0 w-full p-4 flex flex-col top-0 h-full"
          )}
          onFieldsChange={() => {
            // set data for customer
            const customerForm = form.getFieldValue("customer");
            let customer = null;
            if (customerForm) {
              customer = {
                id: customerForm?.id,
                full_name: customerForm?.name,
                contact: {
                  phone_number: customerForm?.phone,
                  email: customerForm?.email,
                },
              };
            }

            // set data for service list
            const services = form.getFieldValue("services") || [];
            const date = checkout?.start_time ?? selectedDate;
            const todayDate = dayjs(date).format("YYYY/MM/DD");
            const products = services.map((service: any) => {
              return {
                id: service?.service?.id,
                name: service?.service?.name,
                price_type: undefined,
                price_unit: undefined,
                price: service?.service?.price,
                staff_id: service?.fullStaff?.id,
                staff_name: service?.fullStaff?.name,
                request_by_client: service?.requestedByClient,
                color: service?.service?.color,
                start_time: dayjs(
                  `${todayDate} ${service.startTime}`
                ).valueOf(),
                end_time: dayjs(`${todayDate} ${service.endTime}`).valueOf(),
                ref: service.ref,
                duration: service.service.duration,
              };
            });

            const totalProducts = products?.reduce(
              (total: any, product: any) => {
                return total + (product?.price || 0);
              },
              0
            );

            // set data for amount list
            const amountsForm = form.getFieldValue("amounts") || [];
            const amounts = amountsForm.map((item: any) => {
              return {
                money: item?.money,
                type: item?.type,
                description: item?.description,
              };
            });

            const productsPrice = products?.reduce(
              (total: any, product: any) => {
                return total + (product?.price || 0);
              },
              0
            );

            const amountsPrice = amounts?.reduce((total: any, amount: any) => {
              return total + (amount?.money || 0);
            }, 0);

            const total =
              (productsPrice || 0) +
              (amountsPrice || 0) +
              (checkout?.tips || 0);

            let payments = checkout?.payments;

            if (
              checkout?.payment_method &&
              checkout?.payment_method != "SPLIT_PAYMENT"
            ) {
              payments = [
                {
                  method: checkout?.payments?.[0]?.method,
                  money: total,
                },
              ];
            }

            updateCheckoutItem({
              ...checkout,
              products,
              amounts,
              customer,
              payments,
              total_products: totalProducts,
            });
          }}
        >
          <CustomerWithActions
            handleOpenClientDrawer={handleOpenClientDrawer}
            form={form}
          />
          <div
            ref={scrollContainerRef}
            className="flex-grow overflow-auto flex-col gap-6 px-4 -mx-4 no-scrollbar"
          >
            <VerticalScrollBar
              container={scrollContainerRef}
              className="w-2 rounded bg-neutral-400"
            />
            {/* customer pick */}
            <AppFormItem name="customer" hidden />
            <AppFormItem name="status" hidden />
            <AppFormItem name="code" hidden />

            {/* service pick */}
            <AppTypography.Text className="text-base text-neutral-200">
              Service
            </AppTypography.Text>

            <ServiceList
              form={form}
              handleOpenServiceDrawer={handleOpenServiceDrawer}
              setAmountIndex={setAmountIndex}
              amountIndex={amountIndex}
            />
          </div>
        </AppForm>
      </StyledDrawer>
      <StyledDrawer
        open={
          isDrawerOpen &&
          size.width < 768 &&
          checkoutState === CHECKOUT_STATE.PAYMENT_TIP_STATE
        }
        onClose={handleCloseMainModal}
        footer={
          <MainFooter form={form} handleCloseMainModal={handleResetMainModal} />
        }
        title={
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
        }
        closeIcon={null}
        headerStyle={{
          paddingTop: "10px",
        }}
        className="[&_.ant-drawer-body]:relative [&_.ant-drawer-body]:overflow-visible"
        mask={false}
        maskClosable={false}
        closable={false}
        contentWrapperStyle={{
          transition: "0s",
        }}
      >
        {size.width < 768 &&
          checkoutState === CHECKOUT_STATE.PAYMENT_TIP_STATE && (
            <PaymentAndTip />
          )}
      </StyledDrawer>
    </>
  );
};

const StyledDrawer = styled(AppDrawer)`
  .ant-drawer-header {
    padding: 0px 16px;
    border-bottom: 0;
  }

  .ant-drawer-body {
    padding: 16px 16px 0;
  }

  .ant-drawer-footer {
    border-top: none;
    position: relative;
    background-color: white;
  }
`;
