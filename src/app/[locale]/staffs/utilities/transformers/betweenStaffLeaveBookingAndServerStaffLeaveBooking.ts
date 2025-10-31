import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import {
  SeverStaffLeaveBooking,
  StaffLeaveBooking,
} from "src/app/[locale]/staffs/models/Staff";
import createTransformer from "src/utilities/createTransformer";
import { v4 } from "uuid";

dayjs.extend(utc);

export const transformSeverStaffLeaveBookingToStaffLeaveBooking =
  createTransformer<SeverStaffLeaveBooking, StaffLeaveBooking>({
    id() {
      return v4();
    },
    displayDate: (value) => {
      return dayjs.unix(Number(value.from_date)).format("ddd MMM D, YYYY");
    },
    startTime: (value) => {
      return dayjs.unix(Number(value.from_date)).format("HH:mm");
    },
    endTime: (value) => {
      return dayjs.unix(Number(value.to_date)).format("HH:mm");
    },
    year(value) {
      return Number(dayjs.unix(Number(value.from_date)).format("YYYY"));
    },
    fromDate: "from_date",
    toDate: "to_date",
    dayjsFromDate: (value) =>
      dayjs.unix(Number(value.from_date)).startOf("day"),
    isAllDay: (value) => {
      const startTime = dayjs.unix(Number(value.from_date)).format("HH:mm");
      const endTime = dayjs.unix(Number(value.to_date)).format("HH:mm");
      return startTime === "00:00" && endTime === "23:59";
    },
  });

export const transformStaffLeaveBookingToServerStaffLeaveBooking =
  createTransformer<StaffLeaveBooking, SeverStaffLeaveBooking>({
    from_date: "fromDate",
    to_date: "toDate",
  });
