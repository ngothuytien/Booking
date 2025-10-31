import dayjs from "dayjs";
import { ANYONE_STAFF } from "src/constants/scheduler";
import {
  ICustomer,
  PostEventsRequest,
  PostTimeReservationRequest,
  ServerEventsRequest,
  ServerPostTimeReservationRequest,
} from "src/models/Scheduler";
import createTransformer from "src/utilities/createTransformer";
import { v4 } from "uuid";

const transformReservationToServerReservation = createTransformer<
  PostEventsRequest,
  ServerEventsRequest
>({
  party_id: "party_id",
  location_id: "location_id",
  customer: (value) => {
    return value?.name
      ? ({
          id: value?.id,
          full_name: value?.name,
          contact: { email: value?.email, phone_number: value?.phone },
        } as ICustomer)
      : undefined;
  },
  start_time: (value) => {
    const pickedDate = dayjs(value?.date).format("YYYY/MM/DD");
    const pickedHour = value?.startTime;

    return dayjs(`${pickedDate} ${pickedHour}`).valueOf();
  },
  end_time: (value) => {
    const pickedDate = dayjs(value?.date).format("YYYY/MM/DD");
    const pickedHour = value?.endTime;
    return dayjs(`${pickedDate} ${pickedHour}`).valueOf();
  },
  products: (value) => {
    return value?.services?.length
      ? value?.services.map((service) => {
          const todayDate = dayjs(value?.date).format("YYYY/MM/DD");
          return {
            staff_id:
              service?.fullStaff?.id !== ANYONE_STAFF.id
                ? service?.fullStaff?.id
                : undefined,
            staff_name:
              service?.fullStaff?.id !== ANYONE_STAFF.id
                ? service?.fullStaff?.name
                : undefined,
            id: service?.service?.id,
            name: service?.service?.name,
            start_time: dayjs(`${todayDate} ${service?.startTime}`).valueOf(),
            end_time: dayjs(`${todayDate} ${service?.endTime}`).valueOf(),
            request_by_client: service?.requestedByClient,
            duration_in_minutes: service?.service?.duration,
            color: service?.service?.color,
            price: service?.service?.price,
            ref: service.ref,
            price_type: service?.service?.priceType,
            price_unit: service?.service?.priceUnit,
          };
        })
      : [];
  },
  payment_data: "payment_data",
  status: "status",
  id: "id",
  type: "type",
  code: "code",
  notes: "notes",
});

const transformTimeReservationToServerTimeReservation = createTransformer<
  PostTimeReservationRequest,
  ServerPostTimeReservationRequest
>({
  party_id: "party_id",
  location_id: "location_id",
  status: "status",
  start_time: (value) => {
    const pickedDate = dayjs(value?.date).format("YYYY/MM/DD");
    const pickedHour = value?.startTime;
    return dayjs(`${pickedDate} ${pickedHour}`).valueOf();
  },
  end_time: (value) => {
    const pickedDate = dayjs(value?.date).format("YYYY/MM/DD");
    const pickedHour = value?.endTime;
    return dayjs(`${pickedDate} ${pickedHour}`).valueOf();
  },
  products: (value) => {
    if (value?.fullStaff?.id !== ANYONE_STAFF.id) {
      return [
        {
          staff_id: value?.fullStaff?.id,
          staff_name: value?.fullStaff?.name,
          ref: v4(),
          // hard code for base schedular
          start_time: dayjs(
            `${dayjs(value?.date).format("YYYY/MM/DD")} ${value?.startTime}`
          ).valueOf(),
          end_time: dayjs(
            `${dayjs(value?.date).format("YYYY/MM/DD")} ${value?.endTime}`
          ).valueOf(),
        },
      ];
    }
    return [
      {
        staff_id: "",
        staff_name: "",
        ref: v4(),
        // hard code for base schedular
        start_time: dayjs(
          `${dayjs(value?.date).format("YYYY/MM/DD")} ${value?.startTime}`
        ).valueOf(),
        end_time: dayjs(
          `${dayjs(value?.date).format("YYYY/MM/DD")} ${value?.endTime}`
        ).valueOf(),
      },
    ];
  },
  payment_data: "payment_data",
  reason: "reason",
  type: "type",
  id: "id",
});

export {
  transformReservationToServerReservation,
  transformTimeReservationToServerTimeReservation,
};
