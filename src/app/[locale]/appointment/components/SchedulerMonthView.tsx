import dayjs, { Dayjs } from "dayjs";
import { useLayoutEffect, useMemo } from "react";
import SchedulerSquareCell from "src/app/[locale]/appointment/components/SchedulerSquareCell";
import {
  MonthViewCol,
  MonthViewRow,
  MonthViewRowData,
} from "src/app/[locale]/appointment/components/models";
import CalendarGridTable from "src/components/Scheduler/CalendarGridTable";
import useLocation from "src/hooks/useLocation";
import useScheduler from "src/hooks/useScheduler";
import { useWindowSize } from "src/hooks/useWindowSize";
import {
  IEvent,
  IStaff,
  PickerType,
  TableRenderCell,
} from "src/models/Scheduler";
import generateConfig from "src/utilities/dateGenerateConfig";
import { getLocationOpenTimeAsHours } from "src/utilities/scheduler";

// interface SchedulerMonthViewProps {
//   startDate: Dayjs;
//   events: IEvent[];
// }

const SchedulerMonthView = () => {
  const { currentLocation } = useLocation();
  const {
    selectedDate: startDate,
    changePickerType,
    events,
    viewAppointment,
    editingAppointmentId,
  } = useScheduler();

  const handleShowDayView = (date: Dayjs, staff?: IStaff) => {
    changePickerType(PickerType.DATE, date, staff);
  };

  const handleEventClick = (event: IEvent) => {
    if (event.id && event.id !== editingAppointmentId) {
      viewAppointment(event.id);
    }
  };

  useLayoutEffect(() => {
    document.body.classList.add("!overflow-hidden");

    return () => {
      document.body.classList.remove("!overflow-hidden");
    };
  }, []);

  // Calculate cell size
  const { width: windowWidth } = useWindowSize();
  const cellSize = useMemo(() => {
    const size = (windowWidth - 64) / 7;

    return size > 140 ? size : 140;
  }, [windowWidth]);

  // Handle week data
  const startOfMonthWeek = useMemo(() => {
    return startDate.startOf("month").startOf("week");
  }, [startDate]);

  const eventsByDays = useMemo(() => {
    const days = startDate.endOf("month").diff(startOfMonthWeek, "days") + 1;

    return Array<number>(days)
      .fill(0)
      .reduce<Record<string, IEvent[]>>((result, _, index) => {
        const currentDay = startOfMonthWeek.add(index, "day");
        const key = `${currentDay.date()}-${currentDay.day()}`;
        result[key] = events.filter((event) => {
          return (
            dayjs(event.startTime).startOf("day").diff(currentDay, "date") === 0
          );
        });

        return result;
      }, {});
  }, [startOfMonthWeek, events]);

  // Handle cols and rows
  const columns = useMemo((): MonthViewCol[] => {
    const firstDay = generateConfig.locale.getWeekFirstDay("en");
    const weekDays = startDate.localeData().weekdays() ?? [];

    return weekDays.map<MonthViewCol>((_, index) => {
      const day = weekDays[(index + firstDay) % 7].slice(0, 3);

      return {
        title: <div className="text-center">{day}</div>,
        key: day,
      };
    });
  }, [startOfMonthWeek]);

  const rows = useMemo((): MonthViewRow[] => {
    const days = startDate.endOf("month").diff(startOfMonthWeek, "days") + 1;
    const weeks = days % 7 === 0 ? days / 7 : Math.floor(days / 7) + 1;

    return Array(weeks)
      .fill(0)
      .map<MonthViewRow>((_, weekIndex) => {
        const firstDay = generateConfig.locale.getWeekFirstDay("en");
        const weekDays = startDate.localeData().weekdays() ?? [];
        const startOfWeek = startOfMonthWeek.add(weekIndex * 7, "day");

        return {
          showTitle: false,
          key: `week-${weekIndex}`,
          data: weekDays.reduce<MonthViewRowData>((result, _, dayIndex) => {
            const day = weekDays[(dayIndex + firstDay) % 7].slice(0, 3);
            const currentDay = startOfWeek.add(dayIndex, "day");

            const openHour = getLocationOpenTimeAsHours(
              currentLocation,
              currentDay
            );

            result[day] = {
              data: {
                date: currentDay,
                events:
                  eventsByDays[`${currentDay.date()}-${currentDay.day()}`],
              },
              disabled: openHour.length === 0,
            };
            return result;
          }, {}),
        };
      });
  }, [startOfMonthWeek, eventsByDays, currentLocation]);

  const handleRenderCell: TableRenderCell<
    {
      events: IEvent[];
      date: Dayjs;
    },
    unknown
  > = (row, cell) => {
    const events = row.data?.[cell.key]?.data?.events;
    const date = row.data?.[cell.key]?.data?.date;

    return events ? (
      <SchedulerSquareCell
        events={events}
        showDate
        date={date}
        onViewDayView={handleShowDayView}
        onEventClick={handleEventClick}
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
      className="!h-[calc(100dvh-8rem)] sm:!h-[calc(100dvh-5.1rem)]"
    />
  );
};

export default SchedulerMonthView;
