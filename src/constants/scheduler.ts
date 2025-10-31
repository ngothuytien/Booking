import { StaffItem, StaffStatus } from "src/app/[locale]/staffs/models/Staff";
import { AppointmentStatus, PickerType } from "src/models/Scheduler";

export const CALENDAR_MINUTE_STEP: 10 | 15 | 20 | 30 = 15;
export const CALENDAR_MINUTE_STEP_IN_NUMBER = CALENDAR_MINUTE_STEP / 60;
export const CALENDAR_GROUP_TITLE_WIDTH = 80;
export const CALENDAR_TIME_TITLE_WIDTH = 56;
export const CALENDAR_DEFAULT_START_TIME = 9;
export const CALENDAR_DEFAULT_END_TIME = 19;
export const DatePickerOptions: { value: PickerType; label: string }[] = [
  { value: PickerType.DATE, label: "Day" },
  { value: PickerType.WEEK, label: "Week" },
  { value: PickerType.MONTH, label: "Month" },
];
export const ANYONE_STAFF: StaffItem = {
  id: "anyone",
  name: "Anyone",
  phoneNumber: "",
  email: "",
  services: [],
  status: StaffStatus.Active,
  locationId: "",
  workingHours: [],
};
export const ToServeReservationStatuses: AppointmentStatus[] = [
  AppointmentStatus.BOOKED,
  AppointmentStatus.CHECK_IN,
];
