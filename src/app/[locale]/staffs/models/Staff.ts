import { Dayjs } from "dayjs";
import { BaseResponse } from "src/models/BaseRequest";
import { JsonPatchOperators } from "src/models/JsonPatch";

export enum StaffStatus {
  Active = "ACTIVE",
  Inactive = "INACTIVE",
}

export interface StaffWorkingHourBreak {
  start: string;
  end: string;
}

export interface StaffWorkingHour {
  enabled: boolean;
  day: number;
  start: string;
  end: string;
  breaks?: [StaffWorkingHourBreak];
}

export interface StaffLeaveBooking {
  id?: string;
  year?: number;
  displayDate?: string;
  startTime?: string;
  endTime?: string;
  fromDate: number;
  toDate: number;
  dayjsFromDate: Dayjs;
  isAllDay?: boolean;
}

export interface StaffLeaveBookingSelectedDate {
  id?: string;
  tempId?: string;
  day?: string;
  date?: Dayjs;
  start?: string;
  end?: string;
  isAllDay?: boolean;
}

export interface Staff {
  id: string;
  name: string;
  avatar?: string;
  phoneNumber: string;
  email: string;
  partyId?: string;
  services: string[];
  workingHours?: StaffWorkingHour[];
  leaveBookings?: StaffLeaveBooking[];
  status: StaffStatus;
  locationId: string;
}

export interface StaffItem extends Staff {}

export interface ServerStaffWorkingHour {
  date: number;
  work_from: string;
  work_to: string;
  break_from?: string;
  break_to?: string;
}

export interface ServerStaff {
  id: string;
  party_id?: string;
  location_id?: string;
  name: string;
  phone: string;
  email: string;
  status: StaffStatus;
  image_url?: string;
  product_ids: Record<string, true>;
  work_hours: ServerStaffWorkingHour[];
  leave_bookings?: SeverStaffLeaveBooking[];
}

export interface SeverStaffLeaveBooking {
  from_date: string;
  to_date: string;
}

export interface GetStaffsRequest {
  partyId?: string;
  locationId?: string;
}
export type GetStaffsResponse = BaseResponse<ServerStaff[]>;

export type GetStaffResponse = BaseResponse<ServerStaff>;

export type CreateStaffRequest = Omit<ServerStaff, "product_ids"> & {
  product_ids: string[];
};
export type CreateStaffResponse = BaseResponse<ServerStaff>;

export type UpdateStaffRequest = {
  operations: JsonPatchOperators;
};
export type UpdateStaffResponse = BaseResponse<ServerStaff>;
