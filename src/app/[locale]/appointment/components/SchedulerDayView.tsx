"use client";

import dayjs, { Dayjs } from "dayjs";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useLayoutEffect, useMemo } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import DayViewCalendarGridCell from "src/app/[locale]/appointment/components/DayView/DayViewCalendarGridCell";
import DayViewCalendarGridHeader from "src/app/[locale]/appointment/components/DayView/DayViewCalendarGridHeader";
import {
  DayViewCol,
  DayViewRow,
  DayViewRowData,
} from "src/app/[locale]/appointment/components/models";
import { isHourInWorkingHour } from "src/app/[locale]/appointment/utilities/time";
import CalendarGridTable from "src/components/Scheduler/CalendarGridTable";
import MobileWeekDays from "src/components/Scheduler/MobileWeekDays";
import {
  ANYONE_STAFF,
  CALENDAR_DEFAULT_START_TIME,
  CALENDAR_MINUTE_STEP_IN_NUMBER,
} from "src/constants/scheduler";
import useScheduler from "src/hooks/useScheduler";
import { useWindowSize } from "src/hooks/useWindowSize";
import { IEvent } from "src/models/Scheduler";
import { createDuration } from "src/utilities/dateTime";
import {
  getStaffLeaveTimeByDate,
  getStaffWorkingHourByDate,
} from "src/utilities/scheduler";
import { twMerge } from "tailwind-merge";
import { v4 } from "uuid";

const setDataEvents = (data: DayViewRowData = {}, events: IEvent[]) => {
  const newData = { ...data };
  events.forEach((event: IEvent) => {
    const col = event.staff?.id || ANYONE_STAFF.id;
    if (newData.hasOwnProperty(col)) {
      if (newData[col].data) {
        newData[col].data!.push(event);
      } else {
        newData[col].data = [event];
      }
    } else {
      newData[col] = { data: [event] };
    }
  });
  return newData;
};

const getRow = (
  key: number,
  selectedDate: Dayjs,
  columns: DayViewCol[],
  events: IEvent[]
): DayViewRow => {
  const time = createDuration(key, "h");
  const rowEvents = events.filter((e: IEvent) => {
    return (
      selectedDate
        .startOf("day")
        .add(time)
        .diff(dayjs(e.startTime), "minute") === 0
    );
  });
  let data: DayViewRowData = {};
  columns.forEach((col: DayViewCol) => {
    const workingHour = getStaffWorkingHourByDate(
      col.data?.workingHours || [],
      selectedDate
    );

    const leaveTime = getStaffLeaveTimeByDate(
      col.data?.leaveBookings || [],
      selectedDate
    );

    const disabled = workingHour
      ? !isHourInWorkingHour(workingHour, key, leaveTime)
      : col.data === ANYONE_STAFF
      ? false
      : true;

    data[col.key] = {
      disabled,
    };
  });
  data = setDataEvents(data, rowEvents);
  return {
    key,
    title: Number.isInteger(key) ? time.format("HH:mm") : time.format("mm"),
    data,
  };
};

const getRows = (
  startTime: number = CALENDAR_DEFAULT_START_TIME,
  selectedDate: Dayjs,
  columns: DayViewCol[],
  events: IEvent[]
) => {
  const list: DayViewRow[] = [];
  for (let time = 0; time <= 24; time += CALENDAR_MINUTE_STEP_IN_NUMBER) {
    const row = getRow(time, selectedDate, columns, events);
    list.push({
      ...row,
      className: twMerge(
        time === startTime && "start-of-working-hour",
        row.className
      ),
    });
  }
  return list;
};

const SchedulerDayView = () => {
  const t = useTranslations();
  const { width } = useWindowSize();
  const sm = width >= 576;
  const {
    selectedDate,
    changeSelectedDate,
    startHour,
    endHour,
    events,
    staffs,
    selectedStaff,
    changeSelectedStaff,
    viewAppointment,
    appointments,
    updateDraftAppointment,
    createDraftAppointment,
    editingAppointmentId,
    draftAppointment,
  } = useScheduler();

  useLayoutEffect(() => {
    document.body.classList.add("!overflow-hidden");

    return () => {
      document.body.classList.remove("!overflow-hidden");
    };
  }, []);

  useEffect(() => {
    if (!draftAppointment?.id) {
      const temp = () => {
        const startHourRow = document
          ?.getElementsByClassName("start-of-working-hour")
          .item(0);

        const tableContainer = document.querySelector(
          ".scheduler-content>div:first-child>#calendar-table"
        );

        if (startHourRow && tableContainer) {
          const { top } = startHourRow.getBoundingClientRect();

          tableContainer.scrollTo({
            top: top - 132 - (sm ? 0 : 112) + tableContainer.scrollTop,
          });
        } else {
          setTimeout(() => {
            temp();
          }, 100);
        }
      };
      temp();
    }
  }, [startHour]);

  const handleEventClick = (event: IEvent) => {
    if (event.id && event.id !== editingAppointmentId) {
      viewAppointment(event.id);
    }
  };

  const columns = useMemo(() => {
    let cols: DayViewCol[] = [{ key: "placeholder", title: " " }];
    if (selectedStaff) {
      cols = [
        {
          key: selectedStaff.id,
          title: selectedStaff.name,
          data: staffs?.find(({ id }) => id === selectedStaff.id),
        },
      ];
    } else if (staffs && staffs.length > 0) {
      cols = staffs.map((staff) => ({
        key: staff.id,
        title: staff.name,
        data: staff,
        disabled: (!startHour && startHour !== 0) || !endHour,
      }));
    }
    return [
      {
        key: "time",
        className: "time",
        isRowTitle: true,
      },
      ...cols,
    ];
  }, [selectedStaff?.id, staffs, selectedDate]);

  const rows: DayViewRow[] = useMemo(
    () => getRows(startHour, selectedDate, columns, events),
    [events, startHour, columns, selectedDate]
  );

  const moveEvent = useCallback(
    (item: IEvent, newCol: DayViewCol, newRow: DayViewRow) => {
      updateDraftAppointment((appointment) => {
        // Calculate new start time
        const newDuration = createDuration(newRow.key, "h");
        const newStartTime = dayjs(item.startTime)
          .startOf("day")
          .add(newDuration);

        // Calculate end time
        const eventDuration = dayjs(item.endTime).diff(
          dayjs(item.startTime),
          "minute"
        );

        const newEndTime = newStartTime.clone().add(eventDuration, "minute");

        const staff = newCol.data!;

        if (appointment?.type === "RESERVATION") {
          return {
            ...appointment,
            staff,
            products: [
              { staff_id: staff.id, staff_name: staff.name, ref: v4() },
            ],
            start_time: newStartTime.valueOf(),
            end_time: newEndTime.valueOf(),
          };
        }

        return {
          ...appointment,
          staff: staff,
          products: appointment?.products?.map((product) => {
            if (product.ref === item.ref) {
              return {
                ...product,
                request_by_client:
                  staff === ANYONE_STAFF ? false : product.request_by_client,
                staff_id: staff.id,
                staff_name: staff.name,
                start_time: newStartTime.valueOf(),
                end_time: newEndTime.valueOf(),
              };
            }
            return product;
          }),
        };
      });
    },
    []
  );

  const handleRenderCell = useCallback(
    (row: DayViewRow, col: DayViewCol) => (
      <DayViewCalendarGridCell
        row={row}
        col={col}
        moveEvent={moveEvent}
        handleEventClick={handleEventClick}
        createDraftAppointment={createDraftAppointment}
        selectedDate={selectedDate}
      />
    ),
    [selectedDate, appointments, editingAppointmentId]
  );

  const handleRenderHeader = useCallback(
    (col: DayViewCol) => (
      <DayViewCalendarGridHeader
        selectedStaff={selectedStaff}
        changeSelectedStaff={changeSelectedStaff}
        selectedDate={selectedDate}
        col={col}
        staffs={staffs}
        startHour={startHour}
        endHour={endHour}
      />
    ),
    [selectedStaff, selectedDate, startHour, endHour, staffs]
  );

  return (
    <div>
      {!sm && (
        <MobileWeekDays
          currentDate={selectedDate}
          onCurrentDateChange={(date) => changeSelectedDate(date, true)}
        />
      )}
      <DndProvider backend={HTML5Backend}>
        <CalendarGridTable
          columns={columns}
          rows={rows}
          renderCell={handleRenderCell}
          renderHeader={handleRenderHeader}
          showNowLine={dayjs().isSame(selectedDate, "day")}
          cellWidth={sm ? 260 : 140}
          tableContainerId="calendar-table"
          className="!h-[calc(100dvh-11rem)] sm:!h-[calc(100dvh-5.1rem)]"
        />
      </DndProvider>
    </div>
  );
};

export default SchedulerDayView;
