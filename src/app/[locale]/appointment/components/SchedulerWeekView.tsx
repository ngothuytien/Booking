"use client";

import dayjs, { Dayjs } from "dayjs";
import { useLayoutEffect, useMemo } from "react";
import SchedulerWeekViewAllStaff from "src/app/[locale]/appointment/components/SchedulerWeekViewAllStaff";
import SchedulerWeekViewOneStaff from "src/app/[locale]/appointment/components/SchedulerWeekViewOneStaff";
import {
  WeekViewCol,
  WeekViewRow,
} from "src/app/[locale]/appointment/components/models";
import useScheduler from "src/hooks/useScheduler";
import { IEvent, IStaff, PickerType } from "src/models/Scheduler";
import { createDuration } from "src/utilities/dateTime";

const SchedulerWeekView = () => {
  const {
    selectedDate,
    changePickerType,
    events,
    staffs = [],
    startHour,
    endHour,
    selectedStaff,
    changeSelectedStaff,
    viewAppointment,
    updateDraftAppointment,
    editingAppointmentId,
  } = useScheduler();

  const selectedStaffItem = useMemo(
    () => staffs.find(({ id }) => id === selectedStaff?.id),
    [selectedStaff, staffs]
  );

  const handleShowDayView = (date: Dayjs, staff?: IStaff) => {
    changePickerType(PickerType.DATE, date, staff);
  };

  const handleEventClick = (event: IEvent) => {
    if (event.id && event.id !== editingAppointmentId) {
      viewAppointment(event.id);
    }
  };

  const moveEvent = (
    item: IEvent,
    newRow: WeekViewRow,
    newCol: WeekViewCol
  ) => {
    updateDraftAppointment((appointment) => {
      return {
        ...appointment,
        products: appointment?.products?.map((product) => {
          if (product.ref === item.ref) {
            // Calculate new start time
            const newDuration = createDuration(newRow.key, "h");
            const newStartTime = (newCol.data?.date ?? dayjs(item.startTime))
              .startOf("day")
              .add(newDuration);

            // Calculate end time
            const eventDuration = dayjs(item.endTime).diff(
              dayjs(item.startTime),
              "minute"
            );

            const newEndTime = newStartTime
              .clone()
              .add(eventDuration, "minute");
            return {
              ...product,
              start_time: newStartTime.valueOf(),
              end_time: newEndTime.valueOf(),
            };
          }
          return product;
        }),
      };
    });
  };

  useLayoutEffect(() => {
    document.body.classList.add("!overflow-hidden");

    return () => {
      document.body.classList.remove("!overflow-hidden");
    };
  }, []);

  if (selectedStaffItem) {
    return (
      <SchedulerWeekViewOneStaff
        staff={selectedStaffItem}
        events={events}
        startDate={selectedDate}
        startHour={startHour}
        endHour={endHour}
        onAllStaffClick={() => changeSelectedStaff(undefined, true)}
        moveEvent={moveEvent}
        onViewDayView={handleShowDayView}
        onEventClick={handleEventClick}
      />
    );
  }

  return (
    <SchedulerWeekViewAllStaff
      startDate={selectedDate}
      events={events}
      staffs={staffs}
      onStaffClick={(staff) => {
        changeSelectedStaff(staff, true);
      }}
      onViewDayView={handleShowDayView}
      onEventClick={handleEventClick}
    />
  );
};

export default SchedulerWeekView;
