import { Dayjs } from "dayjs";
import { StaffItem } from "src/app/[locale]/staffs/models/Staff";
import { ICol, IEvent, IRow, IRowData } from "src/models/Scheduler";

export type DayViewRowData = IRowData<IEvent[]>;
export type DayViewRow = IRow<IEvent[]>;
export type DayViewCol = ICol<StaffItem>;

export type WeekViewRowData = IRowData<IEvent[]>;
export type WeekViewRow = IRow<IEvent[]>;
export type WeekViewCol = ICol<{
  date: Dayjs;
}>;

export type WeekViewOneStaffRowData = IRowData<IEvent[]>;
export type WeekViewOneStaffRow = IRow<IEvent[]>;
export type WeekViewOneStaffCol = ICol<{
  date: Dayjs;
}>;

export type MonthViewRowData = IRowData<{
  events: IEvent[];
  date: Dayjs;
}>;
export type MonthViewRow = IRow<{ events: IEvent[]; date: Dayjs }>;
export type MonthViewCol = ICol<unknown>;
