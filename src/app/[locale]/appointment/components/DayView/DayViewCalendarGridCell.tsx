import { Dayjs } from "dayjs";
import { memo } from "react";
import CalendarCell from "src/app/[locale]/appointment/components/CalendarCell";
import {
  DayViewCol,
  DayViewRow,
} from "src/app/[locale]/appointment/components/models";
import { CALENDAR_MINUTE_STEP_IN_NUMBER } from "src/constants/scheduler";
import { EventType, IEvent, ServerEvent } from "src/models/Scheduler";
import { createDuration, newTimeStampFloatHour } from "src/utilities/dateTime";
import { v4 } from "uuid";

interface DayViewCalendarGridCellProps {
  row: DayViewRow;
  col: DayViewCol;
  moveEvent: (item: IEvent, newCol: DayViewCol, newRow: DayViewRow) => void;
  handleEventClick: (event: IEvent) => void;
  createDraftAppointment: (
    type: EventType,
    defaultValue?: Partial<ServerEvent> | undefined
  ) => void;
  selectedDate: Dayjs;
}

const DayViewCalendarGridCell = ({
  row,
  col,
  moveEvent,
  handleEventClick,
  createDraftAppointment,
  selectedDate,
}: DayViewCalendarGridCellProps) => {
  const events = row.data?.[col.key]?.data ?? [];
  return (
    <div className="handle-render h-full relative">
      <CalendarCell
        events={events}
        moveEvent={(event) => moveEvent(event, col, row)}
        onEventClick={handleEventClick}
        onSelect={(type) => {
          createDraftAppointment(type, {
            type,
            start_time: newTimeStampFloatHour(selectedDate, row.key),
            end_time: newTimeStampFloatHour(
              selectedDate,
              row.key + CALENDAR_MINUTE_STEP_IN_NUMBER
            ),
            staff: col.data,
            products:
              type === "RESERVATION"
                ? [
                    {
                      staff_id: col.data?.id,
                      staff_name: col.data?.name,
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

export default memo(DayViewCalendarGridCell);
