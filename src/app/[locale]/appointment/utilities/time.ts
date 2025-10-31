import { Dayjs } from "dayjs";
import {
  StaffLeaveBooking,
  StaffWorkingHour,
} from "src/app/[locale]/staffs/models/Staff";
import { CALENDAR_MINUTE_STEP_IN_NUMBER } from "src/constants/scheduler";
import { convertToDurationAsHour } from "src/utilities/dateTime";

export function isHourInWorkingHour(
  workingHour: StaffWorkingHour,
  hour: number,
  leaveTime?: StaffLeaveBooking
) {
  const { start, end, breaks } = workingHour;
  const isInWorkingHour =
    hour >= convertToDurationAsHour(start, "HH:mm") &&
    hour < convertToDurationAsHour(end, "HH:mm");

  const breakHour = breaks?.[0];
  let isInBreakTime = false;
  if (breakHour) {
    isInBreakTime =
      hour >= convertToDurationAsHour(breakHour.start, "HH:mm") &&
      hour < convertToDurationAsHour(breakHour.end, "HH:mm");
  }

  let isNotInLeaveTime = true;
  if (leaveTime && leaveTime.startTime && leaveTime.endTime) {
    isNotInLeaveTime =
      hour >= convertToDurationAsHour(leaveTime.endTime, "HH:mm") ||
      hour + CALENDAR_MINUTE_STEP_IN_NUMBER <=
        convertToDurationAsHour(leaveTime.startTime, "HH:mm");
  }

  return isInWorkingHour && !isInBreakTime && isNotInLeaveTime;
}

export function isStartOfWorkingHour(
  workingHour: StaffWorkingHour,
  hour: number
) {
  const { start } = workingHour;

  return hour === convertToDurationAsHour(start, "HH:mm");
}

// Function to round time to nearest quarter hour
export function roundToNearestQuarterHour(time: Dayjs) {
  const roundedMinutes = Math.ceil(time.minute() / 15) * 15;
  return time.minute(roundedMinutes).second(0);
}

export const getStartEndFromServices = (
  services?: any[],
  startField: string = "startTime",
  endField: string = "endTime"
) => {
  const newStartEnd = services?.reduce((acc: any, interval: any) => {
    return {
      [startField]:
        interval[startField] < acc[startField]
          ? interval[startField]
          : acc[startField],
      [endField]:
        interval[endField] > acc[endField] ? interval[endField] : acc[endField],
    };
  }, services[0]);

  if (!newStartEnd) return {};

  if (!newStartEnd[startField]) {
    delete newStartEnd[startField];
  }
  if (!newStartEnd[endField]) {
    delete newStartEnd[endField];
  }

  return newStartEnd;
};
