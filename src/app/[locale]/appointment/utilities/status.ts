import { AppointmentStatus } from "src/models/Scheduler";

export function getAppointmentStatusColor(status?: AppointmentStatus): string {
  switch (status) {
    case AppointmentStatus.BOOKED:
      return "#4DC5E9";
    case AppointmentStatus.NO_SHOW:
      return "#FF8787";
    case AppointmentStatus.CHECK_IN:
      return "#F5BA85";
    case AppointmentStatus.PAID:
      return "#80AC87";
    default:
      return "white";
  }
}

export function getAppointmentStatusText(status: AppointmentStatus) {
  switch (status) {
    case AppointmentStatus.BOOKED:
      return "Booked";
    case AppointmentStatus.NO_SHOW:
      return "No show";
    case AppointmentStatus.CHECK_IN:
      return "Check-in";
    case AppointmentStatus.PAID:
      return "Paid";
    case AppointmentStatus.PENDING:
    case AppointmentStatus.DRAFT:
      return "Draft";
  }
}
