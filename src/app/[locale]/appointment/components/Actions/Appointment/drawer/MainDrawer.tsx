import { CloseOutlined, LeftOutlined } from "@ant-design/icons";
import { useQueryClient } from "@tanstack/react-query";
import classNames from "classnames";
import dayjs, { Dayjs } from "dayjs";
import { capitalize } from "lodash-es";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { ConsentModal } from "src/app/[locale]/appointment/components/Actions/common/consentModal";
import { CustomerWithActions } from "src/app/[locale]/appointment/components/Actions/common/customerWithActions";
import { MainFooter } from "src/app/[locale]/appointment/components/Actions/common/footer";
import { useResetFormOnClose } from "src/app/[locale]/appointment/components/Actions/common/helper";
import { ServiceList } from "src/app/[locale]/appointment/components/Actions/common/mainModalServicesList";
import { ReservationTimePicker } from "src/app/[locale]/appointment/components/Actions/common/timePicker";
import EventRepository from "src/app/[locale]/appointment/repositories/EventRepository";
import { transformReservationToServerReservation } from "src/app/[locale]/appointment/transformers/betweenReservationAndServerReservation";
import {
  getLocationAvailableDate,
  getLocationAvailableTimes,
} from "src/app/[locale]/appointment/utilities/locationOpenDateTime";
import {
  getAppointmentStatusColor,
  getAppointmentStatusText,
} from "src/app/[locale]/appointment/utilities/status";
import { getStartEndFromServices } from "src/app/[locale]/appointment/utilities/time";
import { ServiceItem } from "src/app/[locale]/services/models/Service";
import { Staff } from "src/app/[locale]/staffs/models/Staff";
import AppDatePicker from "src/components/base/AppDatePicker";
import AppDrawer from "src/components/base/AppDrawer";
import AppForm, { AppFormItem } from "src/components/base/AppForm";
import { AppInputTextArea } from "src/components/base/AppInput";
import AppTypography from "src/components/base/AppTypography";
import Edit from "src/components/icons/Edit";
import useLocation from "src/hooks/useLocation";
import useNotification from "src/hooks/useNotification";
import usePartyId from "src/hooks/usePartyId";
import useScheduler from "src/hooks/useScheduler";
import useSyncMutation from "src/hooks/useSyncMutation";
import { AppointmentStatus, PostEventsRequest } from "src/models/Scheduler";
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
  openClientDrawer,
  openServiceDrawer,
}: {
  isDrawerOpen: boolean;
  openClientDrawer: (value: boolean) => void;
  openServiceDrawer: (index?: number) => void;
}) => {
  const {
    editingAppointmentId,
    draftAppointment,
    isEditing,
    setIsEditing,
    selectedDate,
    updateDraftAppointment,
    closeDrawer,
    cancelEditAppointment,
    changeSelectedDate,
  } = useScheduler();

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [form] = AppForm.useForm();

  const watchServices = AppForm.useWatch("services", form);

  const partyId = usePartyId() || "";
  const { currentLocation } = useLocation();
  const notification = useNotification();
  const queryClient = useQueryClient();

  const [consentModal, setConsentModal] = useState<{
    isOpen: boolean;
    type: "DELETE" | "CANCEL" | "WALKIN" | "CONFLICT" | undefined;
  }>({
    isOpen: false,
    type: undefined,
  });

  const handleOpenClientDrawer = () => {
    openClientDrawer(true);
  };

  const handleOpenServiceDrawer = (index?: number) => {
    return openServiceDrawer(index);
  };

  const handleCloseMainModal = () => {
    return closeDrawer();
  };

  const hasOverlap = (services: any) => {
    for (let i = 0; i < services.length - 1; i++) {
      const serviceA = services[i];

      for (let j = i + 1; j < services.length; j++) {
        const serviceB = services[j];

        // Check if the time ranges overlap
        if (
          (serviceA.startTime < serviceB.endTime &&
            serviceA.endTime > serviceB.startTime) ||
          (serviceB.startTime < serviceA.endTime &&
            serviceB.endTime > serviceA.startTime)
        ) {
          // Overlapping time found
          return true;
        }
      }
    }

    // No overlapping time found
    return false;
  };

  const checkConflictSchedular = () => {
    const isOverlappedServices = hasOverlap(watchServices);

    const formValue = form.getFieldsValue(true);
    const data = {
      ...formValue,
      location_id: currentLocation?.id || "",
      party_id: partyId || "",
    };

    if (isOverlappedServices) {
      setConsentModal({ isOpen: true, type: "CONFLICT" });
      return;
    }

    return PAGE_TYPE !== "CREATE"
      ? editReservationMutation.mutate(data)
      : addReservationMutation.mutate(data);
  };

  // Hanld add reservation
  const addReservationMutation = useSyncMutation({
    mutationKey: ["events"],
    mutationFn: (reservation: PostEventsRequest) => {
      const serverEvent = transformReservationToServerReservation(reservation);
      serverEvent.status = AppointmentStatus.BOOKED;

      return EventRepository.post(serverEvent);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["events"] });
      handleCloseMainModal();
      notification.success({
        message: "Add Appointment Successfully",
      });
    },
    onError: () => {
      notification.error({
        message: "Add Appointment Error",
      });
    },
  });

  // Handle edit reservation
  const editReservationMutation = useSyncMutation({
    mutationKey: ["events"],
    mutationFn: (reservation: PostEventsRequest) => {
      const serverEvent = transformReservationToServerReservation(reservation);

      return EventRepository.put(editingAppointmentId || "", {
        ...serverEvent,
        status: reservation?.status,
      });
    },
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: ["events"] });
      handleCloseMainModal();
      notification.success({
        message:
          variables.status === AppointmentStatus.PAID
            ? "Appointment has been paid successfully"
            : "Edit Appointment Successfully",
      });
    },
    onError: () => {
      notification.error({
        message: "Edit Appointment Error",
      });
    },
  });

  const addDraftAppointment = (
    id?: string,
    updateExistedService?: boolean,
    isOnlyStartTimeChange?: boolean
  ) => {
    const frmValue = form.getFieldsValue(true);
    const servicesValue = form.getFieldValue("services") || [];
    let value;

    if (!servicesValue?.length) {
      value = {
        ...frmValue,
        type: "APPOINTMENT",
        location_id: currentLocation?.id || "",
        party_id: partyId || "",
        id: id,
        startTime: frmValue.startTime,
        endTime: dayjs(frmValue?.startTime, "HH:mm")
          .add(15, "minute")
          .format("HH:mm"),
      };
    } else {
      if (servicesValue?.length > 1) {
        const findNewStartEnd = getStartEndFromServices(servicesValue);

        value = {
          ...frmValue,
          type: "APPOINTMENT",
          location_id: currentLocation?.id || "",
          party_id: partyId || "",
          id: id,
          services: servicesValue,
          startTime: findNewStartEnd.startTime,
          endTime: findNewStartEnd.endTime,
        };
      } else {
        if (updateExistedService) {
          const endTime = isOnlyStartTimeChange
            ? dayjs(frmValue.startTime, "HH:mm")
                .add(servicesValue?.[0]?.service?.duration, "minute")
                .format("HH:mm")
            : frmValue.endTime;

          value = {
            ...frmValue,
            type: "APPOINTMENT",
            location_id: currentLocation?.id || "",
            party_id: partyId || "",
            id: id,
            services: servicesValue.map((service: any) => {
              return {
                ...service,
                startTime: frmValue.startTime,
                endTime,
              };
            }),
            startTime: frmValue.startTime,
            endTime,
          };
        } else {
          value = {
            ...frmValue,
            type: "APPOINTMENT",
            location_id: currentLocation?.id || "",
            party_id: partyId || "",
            id: id,
            services: servicesValue,
            startTime: servicesValue[0].startTime,
            endTime: servicesValue[0].endTime,
          };
        }
      }
    }

    const serverEvent = transformReservationToServerReservation(value);

    return updateDraftAppointment(serverEvent);
  };

  const onFinish = (frmValue: {
    code?: string;
    date: string;
    startTime: string;
    endTime: string;
    customer: Record<string, any>;
    services: Array<{
      endTime?: string;
      startTime?: string;
      fullStaff?: Staff;
      requestedByClient?: boolean;
      service?: ServiceItem;
      ref: string;
    }>;
    payment_data: {
      deposit: number;
      tip: number;
    };
    status: AppointmentStatus;
  }) => {
    const value = {
      ...frmValue,
      location_id: currentLocation?.id || "",
      party_id: partyId || "",
    };
    if (PAGE_TYPE !== "CREATE" && frmValue?.status === AppointmentStatus.PAID) {
      return editReservationMutation.mutate(value);
    }
    if (frmValue?.customer?.name) {
      const isOverlappedServices = hasOverlap(frmValue?.services);
      if (isOverlappedServices) {
        setConsentModal({ isOpen: true, type: "CONFLICT" });
        return;
      }
      return PAGE_TYPE !== "CREATE"
        ? editReservationMutation.mutate(value)
        : addReservationMutation.mutate(value);
    }

    return setConsentModal({ isOpen: true, type: "WALKIN" });
  };

  const PAGE_TYPE = useMemo(() => {
    if (editingAppointmentId) {
      return "VIEW";
    }
    return "CREATE";
  }, [editingAppointmentId]);

  const defaultDate = useMemo(() => {
    return getLocationAvailableDate(currentLocation, selectedDate);
  }, [currentLocation, selectedDate]);

  const defaultTime = useMemo(() => {
    const { startTime, endTime } = getLocationAvailableTimes(
      currentLocation,
      selectedDate
    );

    return {
      startTime: dayjs(startTime).format("HH:mm"),
      endTime: dayjs(endTime).format("HH:mm"),
    };
  }, [currentLocation, selectedDate]);

  const updateSelectedDate = (newValue: Dayjs) => {
    if (!newValue.isSame(selectedDate)) {
      changeSelectedDate(newValue);
    }
  };

  useEffect(() => {
    if (draftAppointment) {
      // Should be changed to update all form data
      const frmValue = {
        code: draftAppointment?.code,
        customer: {
          name: draftAppointment?.customer?.full_name,
          phone: draftAppointment?.customer?.contact?.phone_number?.replace(
            "+44",
            "0"
          ),
          id: draftAppointment?.customer?.id,
          email: draftAppointment?.customer?.contact?.email,
        },
        status: draftAppointment?.status,
        date: draftAppointment?.start_time
          ? dayjs(draftAppointment?.start_time)
          : defaultDate,
        startTime: draftAppointment?.start_time
          ? `${dayjs(draftAppointment?.start_time).format("HH:mm")}`
          : defaultTime.startTime,
        endTime: draftAppointment?.end_time
          ? `${dayjs(draftAppointment?.end_time).format("HH:mm")}`
          : defaultTime.endTime,
        payment_data: draftAppointment.payment_data,
        notes: draftAppointment.notes,
        services: draftAppointment?.products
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
                priceType: product?.price_type,
                priceUnit: product?.price_unit,
              },
              staff: product?.staff_name || "Anyone",
              fullStaff: {
                id: product?.staff_id,
                name: product?.staff_name,
              },
              ref: product.ref,
            };
          }),
      };

      updateSelectedDate(frmValue.date);
      return form.setFieldsValue(frmValue);
    }

    updateSelectedDate(defaultDate);

    return form.resetFields();
  }, [draftAppointment]);

  const MainDrawerTitle = useMemo(() => {
    const status = capitalize(
      getAppointmentStatusText(
        draftAppointment?.status ?? AppointmentStatus.DRAFT
      )
    );
    switch (PAGE_TYPE) {
      case "CREATE":
        return (
          <div className="flex items-center py-4 gap-5">
            {/* <CloseOutlined
              className="text-lg cursor-pointer"
              onClick={() => {
                handleCloseMainModal();
              }}
            /> */}
            <div className="flex-col grow justify-center items-start">
              <div className="text-lg font-bold leading-7">New Appointment</div>
            </div>
          </div>
        );
      case "VIEW":
        return (
          <>
            <div className=" justify-start items-center gap-1 flex">
              <div className="w-6 h-4 relative"></div>
            </div>
            <div className="flex items-center gap-6">
              <LeftOutlined
                className="!text-neutral-100 text-2xl cursor-pointer"
                onClick={() => {
                  handleCloseMainModal();
                }}
              />
              <div className="flex-col justify-center items-start">
                <div className="!text-neutral-100 text-lg font-bold font-['Nunito'] leading-[25.20px]">
                  {status}
                </div>
                <div className="!text-neutral-100 text-[13px] font-normal font-['Nunito'] leading-[13px]">
                  {draftAppointment?.code
                    ? `BookingID: ${draftAppointment?.code}`
                    : `No Booking ID`}
                </div>
              </div>

              <div className="whitespace-nowrap ml-auto">
                {isEditing ? (
                  <CloseOutlined
                    className="!text-neutral-100 text-2xl cursor-pointer"
                    onClick={() => {
                      setIsEditing(false);
                      cancelEditAppointment();
                    }}
                  />
                ) : (
                  <Edit
                    className="!text-neutral-100 text-2xl cursor-pointer"
                    onClick={() => {
                      setIsEditing(true);
                    }}
                  />
                )}
              </div>
            </div>
            <div className="rounded-lg border-white justify-center items-center gap-1 flex">
              <div className="w-6 h-14 relative origin-top-left rotate-180"></div>
            </div>
          </>
        );
      default:
        return "New Appointment";
    }
  }, [PAGE_TYPE, draftAppointment, isEditing]);

  // reset form fields when drawer closed
  useResetFormOnClose({
    form,
    open: isDrawerOpen,
  });

  const isPending =
    addReservationMutation.isPending || editReservationMutation.isPending;

  return (
    <>
      <StyledDrawer
        title={MainDrawerTitle}
        open={isDrawerOpen}
        onClose={handleCloseMainModal}
        footer={
          <MainFooter
            hideTotal={watchServices?.length}
            PAGE_TYPE={PAGE_TYPE}
            form={form}
            handleCloseMainModal={handleCloseMainModal}
            canEdit={isEditing}
            isPending={isPending}
          />
        }
        closeIcon={null}
        headerStyle={{
          backgroundColor: `${getAppointmentStatusColor(
            draftAppointment?.status
          )}`,
        }}
        className="[&_.ant-drawer-body]:!relative [&_.ant-drawer-body]:!z-50 [&_.ant-drawer-body]:!overflow-visible "
        mask={false}
        maskClosable={false}
        closable={false}
      >
        <AppForm
          name="mainForm"
          layout="vertical"
          form={form}
          onFinish={onFinish}
          initialValues={{
            date: defaultDate,
            startTime: defaultTime?.startTime,
            endTime: defaultTime?.endTime,
            customer: {},
            services: [],
          }}
          className={twMerge(
            "absolute left-0 w-full p-4 flex flex-col",
            PAGE_TYPE === "CREATE"
              ? "top-0 h-full"
              : "-top-[42px] h-[calc(100%+42px)]"
          )}
          onFieldsChange={(changedFields, allFields) => {
            const shouldUpdate = changedFields.some((field) => {
              return ["services", "startTime", "endTime", "customer"].includes(
                String(
                  typeof field.name === "object" ? field.name[0] : field.name
                )
              );
            });

            if (shouldUpdate) {
              const existedSingleService = allFields?.find((field) => {
                return field.name.toString() === "services";
              });
              const isStartTimeChange = changedFields.some(
                (field) => field.name.toString() === "startTime"
              );
              const isEndTimeChange = changedFields.some(
                (field) => field.name.toString() === "endTime"
              );

              return addDraftAppointment(
                draftAppointment?.id,
                existedSingleService?.value?.length === 1 &&
                  (isStartTimeChange || isEndTimeChange),
                isStartTimeChange && !isEndTimeChange
              );
            }
          }}
        >
          <CustomerWithActions
            PAGE_TYPE={PAGE_TYPE}
            canEdit={isEditing}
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
            <AppFormItem name="payment_data" hidden />

            {/* date pick */}
            <div className="flex flex-col">
              <AppFormItem label="Date" name="date">
                <AppDatePicker
                  className={classNames(
                    "form-date-picker",
                    "!px-4 !py-3 w-full"
                  )}
                  format="ddd, D MMM"
                  disabled={PAGE_TYPE === "VIEW" && !isEditing}
                  style={{
                    fontWeight: "bold",
                  }}
                  getPopupContainer={(trigger) => trigger.parentElement!}
                  showToday={false}
                  allowClear={false}
                  dropdownClassName={classNames("form-date-picker", "w-full")}
                />
              </AppFormItem>

              <div className="flex justify-between gap-5">
                <ReservationTimePicker
                  PAGE_TYPE={PAGE_TYPE}
                  canEdit={isEditing}
                  startTimeDisabled={watchServices?.length > 1}
                  endTimeDisabled={
                    !watchServices?.length || watchServices?.length > 1
                  }
                />
              </div>
            </div>

            {/* service pick */}
            <AppTypography.Text className="text-base text-neutral-200">
              Service
            </AppTypography.Text>

            <ServiceList
              PAGE_TYPE={PAGE_TYPE}
              canEdit={isEditing}
              form={form}
              handleOpenServiceDrawer={handleOpenServiceDrawer}
            />
            <AppFormItem name="notes" label="Note" className="mt-4">
              <AppInputTextArea
                placeholder="Enter note"
                disabled={!isEditing}
                rows={1}
              />
            </AppFormItem>
          </div>
        </AppForm>
      </StyledDrawer>

      <ConsentModal
        isOpen={consentModal.isOpen}
        type={consentModal.type}
        onCancel={() => {
          if (consentModal?.type === "WALKIN") {
            checkConflictSchedular();
            return;
          }
          return setConsentModal({ isOpen: false, type: undefined });
        }}
        addDetailClient={() => {
          handleOpenClientDrawer();
          setConsentModal({ isOpen: false, type: undefined });
          return;
        }}
        isPending={isPending}
      />
    </>
  );
};

const StyledDrawer = styled(AppDrawer)`
  .ant-drawer-header {
    padding: 0px 16px;
    border-bottom: 0;
    z-index: 0;
  }

  .ant-drawer-body {
    padding: 16px 16px 0;
    z-index: 1;
  }

  .ant-drawer-footer {
    border-top: none;
    position: relative;
    background-color: white;
  }
`;
