import {
  ServerStaffWorkingHour,
  StaffWorkingHour,
} from "src/app/[locale]/staffs/models/Staff";
import createTransformer from "src/utilities/createTransformer";

export const transformStaffWorkingHourToServerStaffWorkingHour =
  createTransformer<StaffWorkingHour, ServerStaffWorkingHour>({
    date: "day",
    work_from: "start",
    work_to: "end",
    break_from(value) {
      return value.breaks?.[0] ? value.breaks[0].start : undefined;
    },
    break_to(value) {
      return value.breaks?.[0] ? value.breaks[0].end : undefined;
    },
  });

export const transformServerStaffWorkingHourToStaffWorkingHour =
  createTransformer<ServerStaffWorkingHour, StaffWorkingHour>({
    enabled: () => true,
    day: "date",
    start: "work_from",
    end: "work_to",
    breaks: (value) => {
      return value.break_from && value.break_to
        ? [
            {
              start: value.break_from,
              end: value.break_to,
            },
          ]
        : undefined;
    },
  });
