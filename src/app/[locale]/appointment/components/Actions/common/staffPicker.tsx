import { CheckOutlined } from "@ant-design/icons";
import { FormInstance, Select } from "antd";
import dayjs, { Dayjs } from "dayjs";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import { sortBy } from "lodash-es";
import { useCallback, useEffect, useState } from "react";
import useFetchStaffs from "src/app/[locale]/staffs/hooks/useFetchStaffs";
import {
  StaffItem,
  StaffLeaveBooking,
  StaffStatus,
  StaffWorkingHour,
} from "src/app/[locale]/staffs/models/Staff";
import AppAvatar from "src/components/base/AppAvatar";
import AppBadge from "src/components/base/AppBadge";
import AppForm, { AppFormItem } from "src/components/base/AppForm";
import AppSelect from "src/components/base/AppSelect";
import AppTypography from "src/components/base/AppTypography";
import User from "src/components/icons/User";
import { ToServeReservationStatuses } from "src/constants/scheduler";
import { useDidUpdate } from "src/hooks/useDidUpdate";
import useScheduler from "src/hooks/useScheduler";
import {
  getStaffLeaveTimeByDate,
  getStaffWorkingHourByDate,
} from "src/utilities/scheduler";
import { twMerge } from "tailwind-merge";
dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

export const StaffPicker = ({ form }: { form: FormInstance }) => {
  const { staffs } = useFetchStaffs();
  const [selectedStaff, setSelectedStaff] = useState<string | undefined>(
    undefined
  );
  const [listStaffs, setListStaff] = useState(staffs);
  const startTime = AppForm.useWatch(["startTime"], form);
  const endTime = AppForm.useWatch(["endTime"], form);
  const { draftAppointment, events } = useScheduler();

  useDidUpdate(() => {
    setSelectedStaff(undefined);
    if (draftAppointment?.type === "RESERVATION") {
      setSelectedStaff(draftAppointment?.products?.[0].staff_id);
    }
  }, [draftAppointment]);

  useEffect(() => {
    const newListStaff = sortBy(
      staffs.map((staff) => {
        const isAvailable = isStaffAvailable(staff);
        return {
          ...staff,
          status: isAvailable ? StaffStatus.Active : StaffStatus.Inactive,
        };
      }),
      "name"
    );

    setListStaff(newListStaff);

    const availableStaffs = newListStaff.filter(
      (staff) => staff.status === StaffStatus.Active
    );

    const currentStaff = form.getFieldValue("staff");
    if (!currentStaff) {
      const staff = availableStaffs[0] ?? newListStaff[0];
      form.setFieldValue("staff", staff.name);
      form.setFieldValue("fullStaff", staff);
    }
  }, [staffs, startTime, endTime]);

  const isBookedStaff = (
    staffId: string,
    startTime: number,
    endTime: number,
    eventRef?: string
  ): boolean => {
    const otherEvents = eventRef
      ? events.filter((event) => {
          return draftAppointment?.type === "RESERVATION"
            ? eventRef !== event.id
            : eventRef !== event.ref;
        })
      : events.filter((event) => event.id);

    const bookedEvent = otherEvents
      .filter((reservation) =>
        ToServeReservationStatuses.includes(reservation.status)
      )
      .find((event) => {
        return (
          staffId &&
          staffId === event.staff?.id &&
          event.startTime &&
          event.endTime &&
          !(startTime >= event.endTime || endTime <= event.startTime)
        );
      });

    return !!bookedEvent;
  };

  const isWorkingTime = (
    staffWorkHours: StaffWorkingHour,
    startTime: Dayjs,
    endTime: Dayjs,
    leaveTime?: StaffLeaveBooking
  ) => {
    let isWorking =
      startTime.isSameOrAfter(
        `${startTime.format("YYYY-MM-DD")} ${staffWorkHours.start}`
      ) &&
      endTime.isSameOrBefore(
        `${endTime.format("YYYY-MM-DD")} ${staffWorkHours.end}`
      );

    if (leaveTime && leaveTime.toDate && leaveTime.fromDate) {
      isWorking =
        isWorking &&
        (startTime.isSameOrAfter(dayjs.unix(Number(leaveTime.toDate))) ||
          endTime.isSameOrBefore(dayjs.unix(Number(leaveTime.fromDate))));
    }

    staffWorkHours.breaks?.forEach((item) => {
      isWorking =
        isWorking &&
        (startTime.isSameOrAfter(
          `${startTime.format("YYYY-MM-DD")} ${item.end}`
        ) ||
          endTime.isSameOrBefore(
            `${endTime.format("YYYY-MM-DD")} ${item.start}`
          ));
    });

    return isWorking;
  };

  const isStaffAvailable = useCallback(
    (staff: StaffItem) => {
      if (!startTime || !endTime) {
        return false;
      }

      const selectedDate = form.getFieldValue("date");
      const service = form.getFieldValue("service");

      const start = dayjs(`${selectedDate.format("YYYY-MM-DD")} ${startTime}`);
      const end = dayjs(`${selectedDate.format("YYYY-MM-DD")} ${endTime}`);

      const staffWorkHours = getStaffWorkingHourByDate(
        staff?.workingHours || [],
        selectedDate
      );

      const staffLeaveTime = getStaffLeaveTimeByDate(
        staff?.leaveBookings || [],
        selectedDate
      );

      if (staffWorkHours) {
        if (
          isWorkingTime(staffWorkHours, start, end, staffLeaveTime) &&
          !isBookedStaff(
            staff.id,
            start.valueOf(),
            end.valueOf(),
            draftAppointment?.type === "RESERVATION"
              ? draftAppointment.id
              : service?.ref
          )
        ) {
          return true;
        }
        return false;
      }

      return false; // Staff work hours not available
    },
    [draftAppointment, startTime, endTime]
  );

  return (
    <>
      <AppFormItem hidden name="fullStaff" />
      <AppFormItem label="Staff" name="staff">
        <AppSelect defaultValue="Select a staff" optionLabelProp="label">
          {listStaffs.map((staff) => {
            const selected = staff?.id === selectedStaff;

            return (
              <Select.Option
                key={staff?.id}
                value={staff?.id}
                label={staff?.name}
                className="!p-0 !pr-2 !bg-transparent hover:!bg-primary-green-400"
              >
                <div
                  className={twMerge("w-full flex cursor-pointer")}
                  onClick={() => {
                    form.setFieldValue("staff", staff?.name);
                    form.setFieldValue("fullStaff", staff);
                  }}
                >
                  <div className="flex w-full items-center px-4 py-3">
                    <AppAvatar
                      icon={<User className="text-neutral-300" />}
                      className="mr-3 bg-neutral-400 "
                    />

                    <div className="flex flex-col grow">
                      <AppTypography className="font-bold leading-[22px] text-dark">
                        {staff?.name}
                      </AppTypography>
                      <AppBadge
                        className="flex items-center w-full"
                        status={
                          staff?.status === "ACTIVE" ? "success" : "error"
                        }
                        text={
                          <AppTypography className="leading-3 text-[13px]">
                            {staff?.status === "ACTIVE"
                              ? "Available"
                              : "Not Available"}
                          </AppTypography>
                        }
                      />
                    </div>

                    {selected && (
                      <CheckOutlined className="text-primary-green-100" />
                    )}
                  </div>
                </div>
              </Select.Option>
            );
          })}
        </AppSelect>
      </AppFormItem>
    </>
  );
};
