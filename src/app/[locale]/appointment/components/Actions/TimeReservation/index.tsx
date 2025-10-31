import { CloseOutlined } from "@ant-design/icons";
import { useQueryClient } from "@tanstack/react-query";
import classNames from "classnames";
import dayjs, { Dayjs } from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { StaffPicker } from "src/app/[locale]/appointment/components/Actions/common/staffPicker";
import { ReservationTimePicker } from "src/app/[locale]/appointment/components/Actions/common/timePicker";
import EventRepository from "src/app/[locale]/appointment/repositories/EventRepository";
import { transformTimeReservationToServerTimeReservation } from "src/app/[locale]/appointment/transformers/betweenReservationAndServerReservation";
import { roundToNearestQuarterHour } from "src/app/[locale]/appointment/utilities/time";
import { Staff } from "src/app/[locale]/staffs/models/Staff";
import AppButton from "src/components/base/AppButton";
import AppDatePicker from "src/components/base/AppDatePicker";
import AppDrawer from "src/components/base/AppDrawer";
import AppForm, { AppFormItem } from "src/components/base/AppForm";
import { AppInputTextArea } from "src/components/base/AppInput";
import useLocation from "src/hooks/useLocation";
import useNotification from "src/hooks/useNotification";
import usePartyId from "src/hooks/usePartyId";
import useScheduler from "src/hooks/useScheduler";
import useSyncMutation from "src/hooks/useSyncMutation";
import { PostTimeReservationRequest } from "src/models/Scheduler";
import { createDuration } from "src/utilities/dateTime";
import { twMerge } from "tailwind-merge";
import { styled } from "twin.macro";

interface TimeReservation extends PostTimeReservationRequest {
  type: "RESERVATION";
  location_id: string;
  party_id: string;
}

export const DetailTimeReservation = ({ open }: { open: boolean }) => {
  const [form] = AppForm.useForm();
  const notification = useNotification();
  const queryClient = useQueryClient();
  const partyId = usePartyId() || "";
  const { currentLocation } = useLocation();
  const [isLoading, setIsLoading] = useState(false);

  const {
    editingAppointmentId,
    draftAppointment,
    endHour,
    startHour,
    selectedDate,
    closeDrawer,
    updateDraftAppointment,
  } = useScheduler();

  // Hanld add Block Time
  const addTimeReservationMutation = useSyncMutation({
    mutationKey: ["events"],
    mutationFn: (reservation: PostTimeReservationRequest) => {
      const serverTimeReservation =
        transformTimeReservationToServerTimeReservation(reservation);

      return EventRepository.post(serverTimeReservation);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["events"] });
      handleClose();
      notification.success({
        message: "Add Block Time Successfully",
      });
    },
    onError: () => {
      setIsLoading(false);
      notification.error({
        message: "Add Block Time Error",
      });
    },
  });

  // Hanld add Block Time
  const editTimeReservationMutation = useSyncMutation({
    mutationKey: ["events"],
    mutationFn: (reservation: PostTimeReservationRequest) => {
      const serverTimeReservation =
        transformTimeReservationToServerTimeReservation(reservation);

      return EventRepository.put(editingAppointmentId || "", {
        ...serverTimeReservation,
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["events"] });
      handleClose();
      notification.success({
        message: "Edit Block Time Successfully",
      });
    },
    onError: () => {
      setIsLoading(false);
      notification.error({
        message: "Edit Block Time Error",
      });
    },
  });

  // Hanlde delte Block Time
  const deleteReservationMutation = useSyncMutation({
    mutationKey: ["events", editingAppointmentId, "delete"],
    mutationFn: async () => {
      return EventRepository.delete(editingAppointmentId || "");
    },
    async onSuccess() {
      notification.success({
        message: "Delete Block Time Successfully",
      });
      await queryClient.invalidateQueries({ queryKey: ["events"] });
      handleClose();
    },
    onError() {
      notification.error({
        message: "Delete Block Time Failed",
      });
    },
  });

  const handleClose = () => {
    return closeDrawer();
  };

  const saveDraftTimeReservation = (id?: string) => {
    const frmValue = form.getFieldsValue(true);
    const startTime = frmValue?.startTime
      ? dayjs(frmValue?.startTime, "HH:mm")
      : undefined;
    const endTime = frmValue?.endTime
      ? dayjs(frmValue?.endTime, "HH:mm")
      : undefined;

    const draftValue = {
      ...frmValue,
      type: "RESERVATION",
      location_id: currentLocation?.id || "",
      party_id: partyId || "",
      id: id,
      startTime: frmValue?.startTime,
      endTime:
        !endTime || (startTime && endTime <= startTime)
          ? startTime?.add(15, "minute").format("HH:mm")
          : frmValue?.endTime,
      // endTime: dayjs(frmValue?.startTime, "HH:mm")
      //   .add(15, "minute")
      //   .format("HH:mm"),
    };

    const transformDraftReservation =
      transformTimeReservationToServerTimeReservation(draftValue);

    return updateDraftAppointment(transformDraftReservation);
  };

  const onFinish = (frmValue: {
    date?: Dayjs;
    startDate?: string;
    endDate?: string;
    fullStaff?: Staff;
    reason?: string;
    status: string;
  }) => {
    if (isPending) return;
    setIsLoading(true);
    const transformFrmValue: TimeReservation = {
      ...frmValue,
      type: "RESERVATION",
      location_id: currentLocation?.id || "",
      party_id: partyId || "",
    };

    !editingAppointmentId
      ? addTimeReservationMutation.mutate(transformFrmValue)
      : editTimeReservationMutation.mutate(transformFrmValue);
  };

  const defaultDate = useMemo(() => {
    // Get the current date and time
    const currentDateTime = dayjs();

    const roundEndHour = createDuration(endHour || 0, "h").format("HH:mm");

    // Get the selected date and closing time
    const selectedCloseTime = dayjs(
      currentDateTime.format("YYYY-MM-DD") + " " + roundEndHour,
      { format: "YYYY-MM-DD HH.mm" }
    );

    // Calculate the time difference between closing time and current time
    const timeDifference = selectedCloseTime.diff(currentDateTime, "minutes");

    if (selectedDate.isAfter(currentDateTime, "day")) {
      return selectedDate;
    } else {
      if (timeDifference >= 15) {
        // Logic to determine the default date
        // Closing time - current time is greater than or equal to 15 minutes
        return currentDateTime;
      } else if (timeDifference < 15 && timeDifference >= 0) {
        // Closing time - current time is less than 15 minutes and greater than or equal to 0
        // setSelectedDate(currentDateTime.add(1, "day"));
        return currentDateTime.add(1, "day");
      } else {
        // Current time is greater than closing time
        // setSelectedDate(currentDateTime.add(1, "day"));
        return currentDateTime.add(1, "day");
      }
    }
  }, [selectedDate]);

  const defaultTime = useMemo(() => {
    // Get the current date and time
    let currentDateTime = dayjs();

    // Round startHour to the nearest quarter

    const roundedStartHour = createDuration(startHour || 0, "h").format(
      "HH:mm"
    );

    const roundedEndHour = createDuration(endHour || 0, "h").format("HH:mm");

    // Parse the open and close times
    const openTimeParsed = dayjs(
      currentDateTime.format("YYYY-MM-DD") + " " + roundedStartHour,

      { format: "YYYY-MM-DD HH.mm" }
    );

    const closeTimeParsed = dayjs(
      currentDateTime.format("YYYY-MM-DD") + " " + roundedEndHour,
      { format: "YYYY-MM-DD HH.mm" }
    );

    let startTime, endTime;

    if (currentDateTime.isBefore(openTimeParsed)) {
      // If currentDateTime < openTime
      startTime = openTimeParsed;
      endTime = startTime.add(15, "minutes");
    } else if (closeTimeParsed.diff(currentDateTime, "minutes") >= 15) {
      // If closeTime - currentDateTime >= 15mins
      startTime = roundToNearestQuarterHour(currentDateTime);
      endTime = startTime.add(15, "minutes");
    } else if (
      currentDateTime.isAfter(openTimeParsed) &&
      closeTimeParsed.diff(currentDateTime, "minutes") <= 15
    ) {
      // If currentDateTime > openTime & closeTime - currentDateTime <= 15mins
      startTime = openTimeParsed;
      endTime = startTime.add(15, "minutes");
    } else if (currentDateTime.isAfter(closeTimeParsed)) {
      // If currentTime > closeTime
      startTime = openTimeParsed;
      endTime = startTime.add(15, "minutes");
    }

    // Return the start and end times in string format
    return {
      startTime: startTime?.format("HH:mm") || startHour,
      endTime: endTime?.format("HH:mm") || endHour,
    };
  }, [selectedDate]);

  useEffect(() => {
    if (draftAppointment) {
      const reservationResizeStartTime =
        draftAppointment?.products?.at(0)?.start_time;

      const reservationResizeEndTime =
        draftAppointment?.products?.at(0)?.end_time;

      // Should be changed to update all form data
      const frmValue = {
        status: draftAppointment?.status,
        date: dayjs(draftAppointment?.start_time),
        // user resize => get value of products [start_time, end_time]
        startTime: reservationResizeStartTime
          ? `${dayjs(reservationResizeStartTime).format("HH")}:${dayjs(
              reservationResizeStartTime
            ).format("mm")}`
          : `${dayjs(draftAppointment?.start_time).format("HH")}:${dayjs(
              draftAppointment?.start_time
            ).format("mm")}`,
        endTime: reservationResizeEndTime
          ? `${dayjs(reservationResizeEndTime).format("HH")}:${dayjs(
              reservationResizeEndTime
            ).format("mm")}`
          : `${dayjs(draftAppointment?.end_time).format("HH")}:${dayjs(
              draftAppointment?.end_time
            ).format("mm")}`,
        staff: draftAppointment?.products?.[0]?.staff_name || "Anyone",
        fullStaff: {
          id: draftAppointment?.products?.[0]?.staff_id,
          name: draftAppointment?.products?.[0]?.staff_name,
        },
        reason: draftAppointment?.reason,
      };
      return form.setFieldsValue(frmValue);
    }
    // return form.resetFields();
  }, [draftAppointment]);

  const isPending =
    addTimeReservationMutation.isPending ||
    editTimeReservationMutation.isPending ||
    deleteReservationMutation.isPending ||
    isLoading;

  return (
    <StyledDrawer
      open={open}
      onClose={handleClose}
      title={
        !editingAppointmentId ? (
          <div className="flex items-center py-4 gap-5">
            {/* <CloseOutlined
              className="text-lg cursor-pointer"
              onClick={() => {
                handleClose();
              }}
            /> */}
            <div className="flex-col grow justify-center items-start">
              <div className="text-lg font-bold leading-7">Add Block Time</div>
            </div>
          </div>
        ) : (
          <div className="flex items-center py-4 gap-5">
            <CloseOutlined
              className="text-lg cursor-pointer"
              onClick={() => {
                handleClose();
              }}
            />
            <div className="flex-col grow justify-center items-start inline-flex">
              <div className="self-stretch  text-lg font-bold font-['Nunito'] leading-[25.20px]">
                Edit Block Time
              </div>
            </div>
          </div>
        )
      }
      footer={
        <div className="flex flex-col">
          <div className="flex gap-2 mt-3">
            {!editingAppointmentId ? (
              <AppButton
                className={twMerge(
                  "!h-12 !p-0 flex flex-grow items-center justify-center !bg-white"
                )}
                type="default"
                onClick={handleClose}
                disabled={isPending}
              >
                Discard
              </AppButton>
            ) : (
              <AppButton
                fill="outlined"
                className={twMerge(
                  "!w-20 !h-12 !p-0 flex flex-grow items-center justify-center !bg-white"
                )}
                onClick={() => deleteReservationMutation.mutate()}
                disabled={isPending}
              >
                <div className="text-red-500">Delete</div>
              </AppButton>
            )}

            <AppButton
              type="primary"
              className={twMerge(
                "!w-20 !h-12 !p-0 flex flex-grow items-center justify-center"
              )}
              onClick={() => form.submit()}
              disabled={isPending}
            >
              Save
            </AppButton>
          </div>
        </div>
      }
      closeIcon={null}
      closable={false}
      mask={false}
      maskClosable={false}
    >
      <AppForm
        name="timeReservationFrm"
        form={form}
        onFinish={onFinish}
        initialValues={{
          date: defaultDate,
          startTime: defaultTime.startTime,
          endTime: defaultTime.endTime,
          reason: "",
        }}
        onFieldsChange={(changedFields, allFields) => {
          // reason input change does not affected on calender => just check for another field
          if (
            changedFields?.find((field) => field.name.toString() !== "reason")
          ) {
            return saveDraftTimeReservation(draftAppointment?.id);
          }
        }}
        layout="vertical"
      >
        <AppFormItem name="status" hidden />
        <AppFormItem
          label="Date"
          name="date"
          rules={[
            {
              required: true,
              message: "This field is required",
            },
          ]}
        >
          {/* <AppDatePicker size="large" className="w-full" format="ddd, D MMM" /> */}
          <AppDatePicker
            className={classNames("form-date-picker", "!px-4 !py-3 w-full")}
            format="ddd, D MMM"
            style={{ fontWeight: "bold" }}
            getPopupContainer={(trigger) => trigger.parentElement!}
            showToday={false}
            allowClear={false}
            popupClassName={classNames("form-date-picker", "w-full")}
            // onChange={(value) => {
            //   changeSelectedDate(value || dayjs());
            // }}
          />
        </AppFormItem>

        <div className="flex gap-4">
          <ReservationTimePicker />
        </div>

        <StaffPicker form={form} />

        <AppFormItem label="Reason" name="reason">
          <AppInputTextArea
            rows={4}
            placeholder="Enter reason"
            className="w-full"
          />
        </AppFormItem>
      </AppForm>
    </StyledDrawer>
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
