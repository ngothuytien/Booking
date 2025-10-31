import { ServerStaff, Staff } from "src/app/[locale]/staffs/models/Staff";
import {
  transformSeverStaffLeaveBookingToStaffLeaveBooking,
  transformStaffLeaveBookingToServerStaffLeaveBooking,
} from "src/app/[locale]/staffs/utilities/transformers/betweenStaffLeaveBookingAndServerStaffLeaveBooking";
import {
  transformServerStaffWorkingHourToStaffWorkingHour,
  transformStaffWorkingHourToServerStaffWorkingHour,
} from "src/app/[locale]/staffs/utilities/transformers/betweenStaffWorkingHourAndServerStaffWorkingHour";
import createTransformer from "src/utilities/createTransformer";

export const transformStaffToServerStaff = createTransformer<
  Staff,
  ServerStaff
>({
  id: "id",
  name: "name",
  party_id: "partyId",
  product_ids: (value) =>
    value.services
      ? value.services.reduce<Record<string, true>>((result, service) => {
          result[service] = true;

          return result;
        }, {})
      : {},
  email: "email",
  phone: "phoneNumber",
  work_hours(value) {
    return value.workingHours
      ? value.workingHours.map((hour) => {
          const result =
            transformStaffWorkingHourToServerStaffWorkingHour(hour);
          return result;
        })
      : [];
  },
  leave_bookings(value) {
    return value.leaveBookings
      ? value.leaveBookings.map((leave) =>
          transformStaffLeaveBookingToServerStaffLeaveBooking(leave)
        )
      : [];
  },
  status: "status",
  location_id: "locationId",
});

export const transformServerStaffToStaff = createTransformer<
  ServerStaff,
  Staff
>({
  id: "id",
  name: "name",
  partyId: "party_id",
  services: (value) =>
    value.product_ids ? Object.keys(value.product_ids) : [],
  email: "email",
  phoneNumber: "phone",
  workingHours(value) {
    return Array.isArray(value.work_hours)
      ? value.work_hours.map((hour) =>
          transformServerStaffWorkingHourToStaffWorkingHour(hour)
        )
      : undefined;
  },
  leaveBookings(value) {
    return value.leave_bookings
      ? value.leave_bookings.map((leave) =>
          transformSeverStaffLeaveBookingToStaffLeaveBooking(leave)
        )
      : [];
  },
  status: "status",
  locationId: "location_id",
});
