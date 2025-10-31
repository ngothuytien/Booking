import { TeamOutlined } from "@ant-design/icons";
import dayjs, { Dayjs } from "dayjs";
import { useEffect, useMemo } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import CalendarCell from "src/app/[locale]/appointment/components/CalendarCell";
import {
  WeekViewCol,
  WeekViewRow,
  WeekViewRowData,
} from "src/app/[locale]/appointment/components/models";
import { isHourInWorkingHour } from "src/app/[locale]/appointment/utilities/time";
import { StaffItem } from "src/app/[locale]/staffs/models/Staff";
import CalendarGridTable from "src/components/Scheduler/CalendarGridTable";
import AppButton from "src/components/base/AppButton";
import User from "src/components/icons/User";
import {
  ANYONE_STAFF,
  CALENDAR_MINUTE_STEP_IN_NUMBER,
} from "src/constants/scheduler";
import useScheduler from "src/hooks/useScheduler";
import { useWindowSize } from "src/hooks/useWindowSize";
import { IEvent } from "src/models/Scheduler";
import generateConfig from "src/utilities/dateGenerateConfig";
import { createDuration, newTimeStampFloatHour } from "src/utilities/dateTime";
import {
  getStaffLeaveTimeByDate,
  getStaffWorkingHourByDate,
} from "src/utilities/scheduler";
import { v4 } from "uuid";

interface SchedulerWeekViewOneStaffProps {
  staff: StaffItem;
  events: IEvent[];
  startDate: Dayjs;
  startHour?: number;
  endHour?: number;
  onAllStaffClick?: () => void;
  onViewDayView?: (date: Dayjs) => void;
  moveEvent?: (event: IEvent, row: WeekViewRow, col: WeekViewCol) => void;
  onEventClick?: (event: IEvent) => void;
}

const FIRST_DAY = generateConfig.locale.getWeekFirstDay("en");

const getTimeList = (
  startTime: number = 0,
  endTime: number = 0,
  getTimeItem: (time: number) => WeekViewRow
) => {
  const list: WeekViewRow[] = [];
  for (
    let time = startTime;
    time <= endTime;
    time += CALENDAR_MINUTE_STEP_IN_NUMBER
  ) {
    list.push(getTimeItem(time));
  }
  return list;
};

const SchedulerWeekViewOneStaff = ({
  staff,
  events,
  startDate,
  startHour,
  endHour,
  onAllStaffClick,
  moveEvent,
  onViewDayView,
  onEventClick,
}: SchedulerWeekViewOneStaffProps) => {
  const { createDraftAppointment, draftAppointment } = useScheduler();
  const sm = window.innerWidth >= 576;

  useEffect(() => {
    if (!draftAppointment?.id) {
      const temp = () => {
        const startHourRow = document
          ?.getElementsByClassName("start-of-working-hour")
          .item(0);

        const tableContainer = document.querySelector(
          ".scheduler-content>#calendar-table"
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

  // Calculate cell size
  const { width: windowWidth } = useWindowSize();
  const cellSize = useMemo(() => {
    const size = (windowWidth - 204) / 7;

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
          dayjs(event.startTime).startOf("day").diff(currentDay, "date") ===
            0 && event.staff?.id === staff.id
        );
      });

      return result;
    }, {});
  }, [startOfWeek, events, staff]);

  // Handle cols
  const columns = useMemo((): WeekViewCol[] => {
    const weekDays = startDate.localeData().weekdays() ?? [];

    return [
      {
        key: "staffs",
        title: <div className="w-20" />,
        isRowTitle: true,
      },
      {
        key: "time",
        className: "time",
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
  const rows = useMemo((): WeekViewRow[] => {
    return [
      {
        title: (
          <div className="absolute inset-0 flex flex-col gap-2 items-center justify-between w-full text-center">
            <div className="sticky top-24 flex flex-col items-center">
              <span className="inline-block h-9 w-9 text-center p-2 bg-neutral-400 rounded-full leading-none">
                <User className="text-neutral-300" />
              </span>
              <span className="text-sm text-neutral-100">{staff.name}</span>
            </div>
            <div
              className="px-2 cursor-pointer space-y-2 mb-5 sticky bottom-5"
              onClick={onAllStaffClick}
            >
              <AppButton
                icon={<TeamOutlined className="!text-xl leading-none" />}
                className="!p-2 !w-9 !h-9 "
              />
              <span className="text-sm block text-neutral-100">ALL STAFF</span>
            </div>
          </div>
        ),
        key: `staff-${staff.id}`,
        children: getTimeList(0, 24, (time) => {
          const duration = createDuration(time, "h");
          const weekDays = startDate.localeData().weekdays() ?? [];

          return {
            key: time,
            title: Number.isInteger(time)
              ? duration.format("HH:mm")
              : duration.format("mm"),
            className: time === startHour ? "start-of-working-hour" : undefined,
            data: weekDays.reduce<WeekViewRowData>((result, d, index) => {
              const day = weekDays[(index + FIRST_DAY) % 7];
              const startOfDay = startOfWeek.add(index, "day").startOf("day");
              const workingHour = getStaffWorkingHourByDate(
                staff.workingHours || [],
                startOfDay
              );

              const leaveTime = getStaffLeaveTimeByDate(
                staff.leaveBookings || [],
                startOfDay
              );

              const disabled = workingHour
                ? !isHourInWorkingHour(workingHour, time, leaveTime)
                : staff.id === ANYONE_STAFF.id
                ? false
                : true;

              result[day] = {
                data: eventsByDays[day].filter((event) => {
                  return (
                    startOfDay.add(duration).diff(event.startTime, "minute") ===
                    0
                  );
                }),
                disabled,
              };
              return result;
            }, {}),
          };
        }),
      },
    ];
  }, [staff, eventsByDays, startHour, endHour]);

  const handleRenderCell = (row: WeekViewRow, col: WeekViewCol) => {
    const events = row.data?.[col.key]?.data ?? [];
    return (
      <div className="handle-render h-full relative">
        <CalendarCell
          events={events}
          moveEvent={(event) => moveEvent?.(event, row, col)}
          onEventClick={onEventClick}
          onSelect={(type) => {
            createDraftAppointment(type, {
              type,
              start_time: newTimeStampFloatHour(col.data?.date, row.key),
              end_time: newTimeStampFloatHour(
                col.data?.date,
                row.key + CALENDAR_MINUTE_STEP_IN_NUMBER
              ),
              staff,
              products:
                type === "RESERVATION"
                  ? [
                      {
                        staff_id: staff.id,
                        staff_name: staff.name,
                        ref: v4(),
                      },
                    ]
                  : undefined,
            });
          }}
        >
          {createDuration(row.key, "h").format("HH:mm")} -{" "}
          {createDuration(row.key + CALENDAR_MINUTE_STEP_IN_NUMBER, "h").format(
            "HH:mm"
          )}
        </CalendarCell>
      </div>
    );
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <CalendarGridTable
        columns={columns}
        rows={rows}
        renderCell={handleRenderCell}
        showNowLine={false}
        cellWidth={cellSize}
        tableContainerId="calendar-table"
        className="!h-[calc(100dvh-7.5rem)] sm:!h-[calc(100dvh-5.1rem)]"
      />
    </DndProvider>
  );
};

export default SchedulerWeekViewOneStaff;
