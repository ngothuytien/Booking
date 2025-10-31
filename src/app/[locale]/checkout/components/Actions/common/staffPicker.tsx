import { FormInstance, Select } from "antd";
import dayjs, { Dayjs } from "dayjs";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import { sortBy } from "lodash-es";
import { useCallback, useEffect, useState } from "react";
import EventRepository from "src/app/[locale]/appointment/repositories/EventRepository";
import useCheckout from "src/app/[locale]/checkout/context/useCheckout";
import useFetchStaffs from "src/app/[locale]/staffs/hooks/useFetchStaffs";
import {
  StaffItem,
  StaffStatus,
  StaffWorkingHour,
} from "src/app/[locale]/staffs/models/Staff";
import AppAvatar from "src/components/base/AppAvatar";
import AppBadge from "src/components/base/AppBadge";
import AppForm, { AppFormItem } from "src/components/base/AppForm";
import AppSelect from "src/components/base/AppSelect";
import AppTypography from "src/components/base/AppTypography";
import User from "src/components/icons/User";
import { useDidUpdate } from "src/hooks/useDidUpdate";
import useLocation from "src/hooks/useLocation";
import usePartyId from "src/hooks/usePartyId";
import { ServerEvent } from "src/models/Scheduler";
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
  const { checkout } = useCheckout();
  const [events, setEvents] = useState<ServerEvent[] | null>(null);

  useDidUpdate(() => {
    if (checkout?.products !== undefined) {
      setSelectedStaff(checkout?.products?.[0]?.staff_id);
    }
  }, [checkout]);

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
    if (!currentStaff && newListStaff.length > 0) {
      const staff = availableStaffs[0] ?? newListStaff[0];
      form.setFieldValue("staff", staff.name);
      form.setFieldValue("fullStaff", staff);
    }
  }, [staffs, startTime, endTime]);

  const isWorkingTime = (
    staffWorkHours: StaffWorkingHour,
    startTime: Dayjs,
    endTime: Dayjs
  ) => {
    let isWorking =
      startTime.isSameOrAfter(
        `${startTime.format("YYYY-MM-DD")} ${staffWorkHours.start}`
      ) &&
      endTime.isSameOrBefore(
        `${endTime.format("YYYY-MM-DD")} ${staffWorkHours.end}`
      );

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

  const partyId = usePartyId();
  const { currentLocation } = useLocation();
  const checkStaffIsBooked = (startTime: Dayjs) => {
    if (partyId && currentLocation?.id && !events) {
      const fetchData = async () => {
        EventRepository.get({
          party_id: partyId,
          location_id: currentLocation?.id,
          start_time: startTime.startOf("days").valueOf(),
          end_time: startTime.endOf("days").valueOf(),
          include_all_fields: false,
          exclude_expired_reservations: true,
        })
          .then((res) => res.json())
          .then((data) => {
            setEvents(data);
            return data;
          });
      };
      fetchData();
    }
  };

  const isStaffAvailable = useCallback(
    (staff: StaffItem) => {
      if (!startTime || !endTime) {
        return false;
      }

      const selectedDate = dayjs(checkout?.start_time) || dayjs();

      const start = dayjs(`${selectedDate.format("YYYY-MM-DD")} ${startTime}`);
      const end = dayjs(`${selectedDate.format("YYYY-MM-DD")} ${endTime}`);

      const staffWorkHours = staff?.workingHours?.find(
        (hours) => hours.day - 1 === dayjs(selectedDate).day()
      );

      checkStaffIsBooked(start);
      const bookedEvent = events?.find((event) => {
        return (
          staff.id &&
          staff.id === event.staff?.id &&
          event.start_time &&
          event.end_time &&
          ((start.valueOf() >= event.start_time &&
            start.valueOf() < event.end_time) ||
            (end.valueOf() > event.start_time &&
              end.valueOf() <= event.end_time))
        );
      });

      if (staffWorkHours) {
        if (isWorkingTime(staffWorkHours, start, end) && !bookedEvent) {
          return true;
        }
        return false;
      }

      return false; // Staff work hours not available
    },
    [checkout, startTime, endTime]
  );

  return (
    <>
      <AppFormItem hidden name="fullStaff" />
      <AppFormItem label="Staff" name="staff">
        <AppSelect optionLabelProp="label">
          {listStaffs.map((staff) => {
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
