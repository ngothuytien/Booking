import { useMutation, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { find, upperCase } from "lodash-es";
import { useRouter } from "next-intl/client";
import { useState } from "react";
import EventRepository from "src/app/[locale]/appointment/repositories/EventRepository";
import { ClientDrawer } from "src/app/[locale]/checkout/components/Actions/Appointment/drawer/ClientDrawer";
import { MainDrawer } from "src/app/[locale]/checkout/components/Actions/Appointment/drawer/MainDrawer";
import { ServiceDrawer } from "src/app/[locale]/checkout/components/Actions/Appointment/drawer/ServiceDrawer";
import useCheckout from "src/app/[locale]/checkout/context/useCheckout";
import {
  CHECKOUT_STATE,
  CheckoutItem,
} from "src/app/[locale]/checkout/models/Checkout";
import { PAYMENT_METHOD } from "src/app/[locale]/checkout/models/CheckoutPayment";
import CheckoutRepository from "src/app/[locale]/checkout/repositories/CheckoutRepository";
import MailRepository from "src/app/[locale]/checkout/repositories/MailRepository";
import ReservationRepository from "src/app/[locale]/checkout/repositories/ReservationRepository";
import SmsRepository from "src/app/[locale]/checkout/repositories/SmsRepository";
import {
  transformCheckoutToPatchCheckout,
  transformPartialCheckoutToCheckout,
} from "src/app/[locale]/checkout/transformers/betweenPartialCheckoutToCheckout";
import { AppFormProvider } from "src/components/base/AppForm";
import useLocation from "src/hooks/useLocation";
import useNotification from "src/hooks/useNotification";
import useSyncMutation from "src/hooks/useSyncMutation";
import { AppointmentStatus, ServerEvent } from "src/models/Scheduler";
import { v4 } from "uuid";

interface DetailAppointmentProps {
  reservation?: ServerEvent;
  isOpen: boolean;
  setSelectedMenu: (menu: string | undefined) => void;
}

export const DetailAppointment = ({
  reservation,
  isOpen,
  setSelectedMenu,
}: DetailAppointmentProps) => {
  const [isClientDrawerOpen, setClientDrawerOpen] = useState(false);
  const [amountIndex, setAmountIndex] = useState<number | undefined>(undefined);
  const [serviceDrawerState, setServiceState] = useState<{
    isOpen: boolean;
    index?: number;
  }>({ isOpen: false, index: undefined });
  const router = useRouter();
  const {
    checkout,
    totalMoney,
    checkoutState,
    selectCheckouId,
    setCheckoutState,
    updateCheckoutItem,
    setSelectedCheckoutId,
    setReveravtionSelectId,
  } = useCheckout();
  const queryClient = useQueryClient();
  const notification = useNotification();
  const { currentLocation, locations } = useLocation();

  const defaultStartCheckoutTime = () => {
    const time = dayjs();
    if (checkout?.products && checkout.products.length > 0) {
      const serviceStartTime = dayjs(checkout.products[0].start_time).format(
        "HH:mm:00"
      );
      const serviceEndTime = dayjs(
        checkout.products[checkout.products.length - 1].end_time
      ).format("HH:mm:00");
      const startTime = dayjs(
        `${time.format("YYYY-MM-DD")} ${serviceStartTime}`
      );
      const endTime = dayjs(`${time.format("YYYY-MM-DD")} ${serviceEndTime}`);
      return {
        startTime: startTime.valueOf(),
        endTime: endTime.valueOf(),
      };
    }

    return {
      startTime: time.valueOf(),
      endTime: time.valueOf(),
    };
  };

  const submitCheckout = useMutation({
    mutationKey: ["checkout"],
    mutationFn: () => {
      setCheckoutState(CHECKOUT_STATE.LOADING);
      return CheckoutRepository.create(
        transformPartialCheckoutToCheckout(checkout)
      ).then((data) => data.json());
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ["reservations"] });
      notification.success({
        duration: 3,
        className: "ant-notification-top-disable-hover",
        message: "Checkout Successfully",
      });
      if (checkout?.booking_id) {
        editReservationMutation.mutate();
      } else {
        setCheckoutState(CHECKOUT_STATE.COMPLETE_STATE);
      }

      const locationHasGGReviewLink = find(locations, {
        id: currentLocation?.id,
      })?.googleReviewLink;

      if (data?.data?.customer?.contact?.email && locationHasGGReviewLink) {
        sendReviewEmail(data?.data);
      }

      console.log("before check send SMS data: ", data?.data);
      console.log(
        "before check send SMS locationHasGGReviewLink: ",
        locationHasGGReviewLink
      );
      if (
        data?.data?.customer?.contact?.phone_number &&
        locationHasGGReviewLink
      ) {
        console.log("before call function send SMS data: ", data?.data);
        sendReviewSms(data?.data);
      }

      router.push("/checkout");
      // setReveravtionSelectId(undefined);
      setSelectedCheckoutId(data.data.id);
    },
    onError() {
      setCheckoutState(CHECKOUT_STATE.PAYMENT_TIP_STATE);
      notification.error({
        duration: 3,
        className: "ant-notification-top-disable-hover",
        message: "Checkout Error",
      });
    },
  });

  const updateTransaction = useMutation({
    mutationKey: ["checkout", selectCheckouId, "update"],
    mutationFn: () => {
      setCheckoutState(CHECKOUT_STATE.LOADING);
      return CheckoutRepository.update(
        selectCheckouId || "",
        transformCheckoutToPatchCheckout(checkout, [
          "party_id",
          "location_id",
          "location",
          "reservation_id",
          "booking_id",
          "tipType",
          "payment_method_type",
          "start_time",
          "end_time",
        ])
      ).then((data) => data.json());
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ["reservations"] });
      notification.success({
        duration: 3,
        className: "ant-notification-top-disable-hover",
        message: "Checkout Successfully",
      });
      editReservationMutation.mutate();
      router.push("/checkout");
      setReveravtionSelectId(undefined);
      setSelectedCheckoutId(data.data.id);
    },
    onError() {
      setCheckoutState(CHECKOUT_STATE.PAYMENT_TIP_STATE);
      notification.error({
        duration: 3,
        className: "ant-notification-top-disable-hover",
        message: "Checkout Error",
      });
    },
  });

  const addReservationMutation = useSyncMutation({
    mutationKey: ["events"],
    mutationFn: () => {
      setCheckoutState(CHECKOUT_STATE.LOADING);
      const postData = {
        party_id: checkout?.party_id ?? "",
        location_id: checkout?.location_id ?? "",
        customer: checkout?.customer
          ? {
              id: checkout?.customer?.id ?? "",
              full_name: checkout?.customer?.full_name ?? "",
              contact: {
                email: checkout?.customer?.contact?.email ?? "",
                phone_number: checkout?.customer?.contact?.phone_number ?? "",
              },
            }
          : null,
        start_time: checkout?.start_time,
        end_time: checkout?.end_time,
        products: checkout?.products?.map((service) => {
          return {
            id: service?.id ?? "",
            name: service?.name ?? "",
            duration_in_minutes: service?.duration_in_minutes ?? 0,
            price_type: service?.price_type ?? "",
            price_unit: service?.price_unit ?? "",
            price: service?.price ?? 0,
            color: service?.color ?? "",
            staff_id: service?.staff_id ?? "",
            staff_name: service?.staff_name ?? "",
            request_by_client: service?.request_by_client,
            start_time: service?.start_time,
            end_time: service?.end_time,
            ref: service?.ref ?? "",
          };
        }),
        status: AppointmentStatus.PAID,
        is_new_checkout: true,
        payment_data: {
          deposit: 0,
          tip: checkout?.tips || 0,
        },
      };

      return EventRepository.post(postData).then((data) => data.json());
    },
    onSuccess: async (data) => {
      updateCheckoutItem({ ...checkout, reservation_id: data?.id });
      setTimeout(() => {
        submitCheckout.mutate();
      }, 500);
    },
    onError: () => {
      setCheckoutState(CHECKOUT_STATE.PAYMENT_TIP_STATE);
      notification.error({
        duration: 3,
        className: "ant-notification-top-disable-hover",
        message: "Checkout Error",
      });
    },
  });

  const editReservationMutation = useSyncMutation({
    mutationKey: ["events"],
    mutationFn: () => {
      const customer = checkout?.customer
        ? {
            id: checkout?.customer?.id || "",
            full_name: checkout?.customer?.full_name || "",
            contact: checkout?.customer?.contact
              ? {
                  email: checkout.customer.contact.email || "",
                  phone_number: checkout.customer.contact.phone_number || "",
                }
              : undefined,
          }
        : undefined;

      const products = checkout?.products
        ? checkout?.products.map((product) => {
            return {
              id: product.id,
              name: product.name || "",
              price_type: product.price_type || "",
              price_unit: product.price_unit || "",
              price: product.price,
              staff_id: product.staff_id || "",
              staff_name: product.staff_name || "",
              request_by_client: product.request_by_client,
              start_time: product.start_time,
              end_time: product.end_time,
              ref: product.ref || "",
              duration_in_minutes: product.duration_in_minutes,
            };
          })
        : undefined;

      let serverEvent = {
        party_id: checkout?.party_id || "",
        location_id: checkout?.location_id || "",
        status: AppointmentStatus.PAID,
        customer: customer,
        products: products,
        start_time: checkout?.start_time,
        end_time: checkout?.end_time,
        ref: checkout?.ref,
        payment_data: {
          deposit: reservation?.payment_data?.deposit || 0,
          tip: checkout?.tips || 0,
        },
      };

      serverEvent = { ...serverEvent };
      return ReservationRepository.put(
        checkout?.reservation_id || "",
        serverEvent
      );
    },
    onSuccess: async (_, variables) => {
      setCheckoutState(CHECKOUT_STATE.COMPLETE_STATE);
    },
    onError: () => {
      setCheckoutState(CHECKOUT_STATE.COMPLETE_STATE);
    },
  });

  const { mutate: sendReviewEmail } = useMutation({
    mutationKey: ["sendMailReview"],
    mutationFn: (checkOutInfo: CheckoutItem) => {
      const data = {
        location_id: checkOutInfo?.location_id,
        party_id: checkOutInfo?.party_id,
        subscriber_id: checkOutInfo?.customer?.contact?.email,
        customer_name: checkOutInfo?.customer?.full_name,
        reservation_id: checkOutInfo.reservation_id,
      };

      return MailRepository.sendReviewMail(data);
    },
  });

  const { mutate: sendReviewSms } = useMutation({
    mutationKey: ["sendReviewSms"],
    mutationFn: (checkOutInfo: CheckoutItem) => {
      const data = {
        party_id: checkOutInfo?.party_id,
        location_id: checkOutInfo?.location_id,
        subscriber_id: checkOutInfo?.customer?.contact?.phone_number,
        reservation_id: checkOutInfo.reservation_id,
        reservation_code: checkOutInfo?.booking_id,
        customer_name: checkOutInfo?.customer?.full_name,
      };

      console.log("send SMS data: ", data);
      return SmsRepository.sendReviewSms(data);
    },
  });

  return (
    <AppFormProvider
      onFormFinish={(name, { values, forms }) => {
        if (name === "customerForm") {
          const { mainForm } = forms;
          if (values?.services) {
            const servicesValue = values?.services?.products?.map(
              (product: any) => {
                return {
                  startTime: `${dayjs(product?.start_time).format(
                    "HH"
                  )}:${dayjs(product?.start_time).format("mm")}`,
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
                  ref: product.ref || v4(),
                };
              }
            );
            mainForm.setFieldValue("services", servicesValue);
          }
          mainForm.setFieldValue("customer", { ...values.customer });
          mainForm.validateFields(["customer"]);
        }
        if (name === "serviceForm") {
          const { mainForm } = forms;
          const selectedService = values;

          const currentServices = mainForm.getFieldValue("services") || [];

          let listServices: any[];

          // // When user edit added service => update the old service = new one
          if (selectedService?.replaceIndex !== undefined) {
            listServices = currentServices.map((item: any, index: number) =>
              index === selectedService.replaceIndex
                ? {
                    ...selectedService,
                    ref: v4(),
                  }
                : item
            );
          } else {
            listServices = [
              ...currentServices,
              {
                ...selectedService,
                ref: v4(),
              },
            ];
          }

          // sort alphabetical by service name
          const sortServices = listServices.sort(
            (a, b) => a.start_time - b.start_time
          );

          mainForm.setFieldValue("services", sortServices);
          mainForm.validateFields(["services"]);
        }
        if (name === "amountForm") {
          const { mainForm } = forms;
          const currentAmount = mainForm.getFieldValue("amounts") || [];
          let listAmount: any[];
          if (values.type === "-") {
            values.money = -1 * values.money;
          }
          if (amountIndex != undefined) {
            currentAmount[amountIndex] = values;
            listAmount = currentAmount;
          } else {
            listAmount = [...currentAmount, values];
          }
          mainForm.setFieldValue("amounts", listAmount);
          mainForm.validateFields(["amounts"]);
        }
        if (name === "mainForm") {
          const defaultTime = defaultStartCheckoutTime();
          if (checkout?.payment_method_type !== "SPLIT_PAYMENT") {
            const productsPrice = checkout?.products?.reduce(
              (total, product) => {
                return total + (product?.price || 0);
              },
              0
            );

            const amountsPrice = checkout?.amounts?.reduce((total, amount) => {
              return total + (amount?.money || 0);
            }, 0);

            const total =
              (productsPrice || 0) +
              (amountsPrice || 0) +
              (checkout?.tips || 0) -
              (checkout?.paid || 0);

            const payments = [
              {
                method:
                  checkout?.payment_method_type ||
                  upperCase(PAYMENT_METHOD.CASH),
                money: total,
              },
            ];

            const payment_method =
              checkout?.payment_method ?? upperCase(PAYMENT_METHOD.CASH);

            updateCheckoutItem({
              ...checkout,
              payments,
              total: totalMoney,
              time_submit: checkout?.time_submit ?? Date.now(),
              payment_method,
              start_time: checkout?.start_time || defaultTime?.startTime,
              end_time: checkout?.end_time || defaultTime?.endTime,
            });
          } else {
            updateCheckoutItem({
              ...checkout,
              total: totalMoney,
              time_submit: checkout?.time_submit ?? Date.now(),
              start_time: checkout?.start_time || defaultTime?.startTime,
              end_time: checkout?.end_time || defaultTime?.endTime,
            });
          }

          if (selectCheckouId) {
            return updateTransaction.mutate();
          }
          if (!checkout?.booking_id) {
            return addReservationMutation.mutateAsync();
          }
          submitCheckout.mutate();
        }
      }}
    >
      <MainDrawer
        isDrawerOpen={
          isOpen &&
          checkoutState !== CHECKOUT_STATE.COMPLETE_STATE &&
          checkoutState !== CHECKOUT_STATE.LOADING
        }
        isClientDrawerOpen={isClientDrawerOpen}
        openClientDrawer={(value) => setClientDrawerOpen(value)}
        isServiceDrawerOpen={serviceDrawerState.isOpen}
        openServiceDrawer={(index) => setServiceState({ isOpen: true, index })}
        reservation={reservation}
        setAmountIndex={setAmountIndex}
        amountIndex={amountIndex}
        setSelectedMenu={setSelectedMenu}
      />
      <ClientDrawer
        isClientDrawerOpen={isClientDrawerOpen}
        closeClientDrawer={(value) => setClientDrawerOpen(value)}
      />
      <ServiceDrawer
        isServiceDrawerOpen={serviceDrawerState?.isOpen}
        serviceIndex={serviceDrawerState?.index}
        closeServiceDrawer={() =>
          setServiceState({ isOpen: false, index: undefined })
        }
      />
    </AppFormProvider>
  );
};
