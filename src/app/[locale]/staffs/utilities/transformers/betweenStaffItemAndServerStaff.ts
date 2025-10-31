import { ServerStaff, StaffItem } from "src/app/[locale]/staffs/models/Staff";
import { transformSeverStaffLeaveBookingToStaffLeaveBooking } from "src/app/[locale]/staffs/utilities/transformers/betweenStaffLeaveBookingAndServerStaffLeaveBooking";
import { transformServerStaffWorkingHourToStaffWorkingHour } from "src/app/[locale]/staffs/utilities/transformers/betweenStaffWorkingHourAndServerStaffWorkingHour";
import createTransformer from "src/utilities/createTransformer";

export const transformServerStaffToStaffItem = createTransformer<
  ServerStaff,
  StaffItem
>({
  id: "id",
  name: "name",
  email: "email",
  phoneNumber: "phone",
  services: (value) =>
    value.product_ids ? Object.keys(value.product_ids) : [],
  workingHours(value) {
    return value.work_hours
      ? value.work_hours.map((hour) =>
          transformServerStaffWorkingHourToStaffWorkingHour(hour)
        )
      : [];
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
