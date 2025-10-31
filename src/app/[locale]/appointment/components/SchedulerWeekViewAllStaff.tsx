"use client";

import dayjs, { Dayjs } from "dayjs";
import { useMemo, useRef } from "react";
import SchedulerSquareCell from "src/app/[locale]/appointment/components/SchedulerSquareCell";
import {
  WeekViewCol,
  WeekViewRow,
  WeekViewRowData,
} from "src/app/[locale]/appointment/components/models";
import { StaffItem } from "src/app/[locale]/staffs/models/Staff";
import CalendarGridTable from "src/components/Scheduler/CalendarGridTable";
import User from "src/components/icons/User";
import { ANYONE_STAFF } from "src/constants/scheduler";
import useLocation from "src/hooks/useLocation";
import { useWindowSize } from "src/hooks/useWindowSize";
import { IEvent, IStaff, TableRenderCell } from "src/models/Scheduler";
import generateConfig from "src/utilities/dateGenerateConfig";
import {
  getLocationOpenTimeAsHours,
  getStaffWorkingHourByDate,
} from "src/utilities/scheduler";

interface SchedulerWeekViewAllStaffProps {
  startDate: Dayjs;
  events: IEvent[];
  staffs: StaffItem[];
  onStaffClick?: (staff: IStaff, index: number) => void;
  onViewDayView?: (date: Dayjs) => void;
  onEventClick?: (event: IEvent) => void;
}

const FIRST_DAY = generateConfig.locale.getWeekFirstDay("en");

const SchedulerWeekViewAllStaff = ({
  startDate,
  events,
  staffs,
  onStaffClick,
  onViewDayView,
  onEventClick,
}: SchedulerWeekViewAllStaffProps) => {
  const { currentLocation } = useLocation();
  // Calculate cell size
  const { width: windowWidth } = useWindowSize();
  const cellSize = useMemo(() => {
    const size = (windowWidth - 144) / 7;

    return size > 140 ? size : 140;
  }, [windowWidth]);

  // Handle week data
  const startOfWeek = useMemo(() => {
    return startDate.startOf("week");
  }, [startDate]);

  const eventsByDays = useMemo(() => {
    const weekDays = startDate.localeData().weekdays() ?? [];
    return weekDays.reduce<Record<string, IEvent[]>>((result, _, index) => {
      const currentDay = startOfWeek.add(index, "day");
      const day = weekDays[(index + FIRST_DAY) % 7];
      result[day] = events.filter((event) => {
        return (
          dayjs(event.startTime).startOf("day").diff(currentDay, "date") === 0
        );
      });

      return result;
    }, {});
  }, [startOfWeek, events]);

  // Handle cols
  const columns = useMemo((): WeekViewCol[] => {
    const weekDays = startDate.localeData().weekdays() ?? [];

    return [
      {
        key: "staffs",
        title: <div className="w-20" />,
        isRowTitle: true,
      },
      ...weekDays.map<WeekViewCol>((_, index) => {
        const day = weekDays[(index + FIRST_DAY) % 7];
        const currentDay = startOfWeek.add(index, "day");

        return {
          title: (
            <div
              className="text-center cursor-pointer"
              onClick={() => onViewDayView?.(currentDay)}
            >
              <p>
                {day.slice(0, 3)} {currentDay.get("date")}
              </p>
              <span className="text-2xs text-neutral-300 -mt-[1px] block">
                {eventsByDays[day].length} appointments
              </span>
            </div>
          ),
          key: day,
          data: {
            date: currentDay,
          },
        };
      }),
    ];
  }, [startOfWeek, eventsByDays]);

  // Handle rows
  const onStaffClickRef = useRef(onStaffClick);
  onStaffClickRef.current = onStaffClick;

  const rows = useMemo((): WeekViewRow[] => {
    return staffs.map((staff, index) => {
      const weekDays = startDate.localeData().weekdays() ?? [];

      return {
        title: (
          <div
            className="absolute left-0 top-1/2 -translate-y-1/2 flex flex-col gap-2 items-center w-full text-center cursor-pointer"
            onClick={() => onStaffClickRef.current?.(staff, index)}
          >
            <span className="inline-block h-9 w-9 text-center p-2 bg-neutral-400 rounded-full leading-none">
              <User className="text-neutral-300" />
            </span>
            {staff.name}
          </div>
        ),
        key: `staff-${staff.id}`,

        data: weekDays.reduce<WeekViewRowData>((result, _, index) => {
          const currentDay = startOfWeek.add(index, "day");
          const day = weekDays[(index + FIRST_DAY) % 7];

          const workingHour = getStaffWorkingHourByDate(
            staff.workingHours || [],
            currentDay
          );

          const openHour = getLocationOpenTimeAsHours(
            currentLocation,
            currentDay
          );

          result[day] = {
            data: eventsByDays[day].filter((event) => {
              return staff.id === event.staff?.id;
            }),
            disabled: openHour.length
              ? workingHour
                ? false
                : staff === ANYONE_STAFF
                ? false
                : true
              : true,
          };

          return result;
        }, {}),
      };
    });
  }, [staffs, eventsByDays, startOfWeek, currentLocation]);

  const handleRenderCell: TableRenderCell<
    IEvent[],
    {
      date: Dayjs;
    }
  > = (row, cell) => {
    const events = row.data?.[cell.key]?.data;

    return events ? (
      <SchedulerSquareCell
        events={events}
        showDate={false}
        date={cell.data?.date}
        onViewDayView={onViewDayView}
        onEventClick={onEventClick}
        eventsToShow={cellSize <= 165 ? 2 : 3}
      />
    ) : null;
  };

  return (
    <CalendarGridTable
      columns={columns}
      rows={rows}
      renderCell={handleRenderCell}
      cellWidth={cellSize}
      cellHeight={cellSize}
      showNowLine={false}
      bodyGap={false}
      rowTitlePlacement="center"
      className="!h-[calc(100dvh-7.5rem)] sm:!h-[calc(100dvh-5.1rem)]"
    />
  );
};

export default SchedulerWeekViewAllStaff;
