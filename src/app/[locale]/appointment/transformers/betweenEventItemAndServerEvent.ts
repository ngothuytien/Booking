import { ANYONE_STAFF } from "src/constants/scheduler";
import {
  AppointmentStatus,
  EventItem,
  ServerEvent,
} from "src/models/Scheduler";
import createTransformer from "src/utilities/createTransformer";

export const transformServerEventToEventItem = createTransformer<
  ServerEvent["products"][number] & { status: AppointmentStatus },
  EventItem
>({
  id: () => "",
  startTime: "start_time",
  endTime: "end_time",
  service: "name",
  serviceId: "id",
  color: "color",
  staff: (_, value) =>
    value.staff_id && value.staff_name
      ? {
          id: value.staff_id,
          name: value.staff_name,
        }
      : ANYONE_STAFF,
  customerName() {
    return "";
  },
  wishlist: "request_by_client",
  type: () => "APPOINTMENT",
  position: () => 1,
  overlapNum: () => 1,
  widthMultiNum: () => 1,
  ref: "ref",
  status: "status",
});
