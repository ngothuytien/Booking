import { useQuery } from "@tanstack/react-query";
import { Dayjs } from "dayjs";
import EventRepository from "src/app/[locale]/appointment/repositories/EventRepository";
import { transformServerEventToEventItem } from "src/app/[locale]/appointment/transformers/betweenEventItemAndServerEvent";
import useLocation from "src/hooks/useLocation";
import usePartyId from "src/hooks/usePartyId";
import { PickerType } from "src/models/Scheduler";
import { v4 } from "uuid";

interface UseFetchEventsProps {
  selectedDate: Dayjs;
  viewType: PickerType;
}

export default function useFetchEvents({
  selectedDate,
  viewType,
}: UseFetchEventsProps) {
  const partyId = usePartyId();
  const { currentLocation } = useLocation();
  const selectedDateKey = selectedDate.format("YYYYMMDD");
  const { data, isLoading, isFetching } = useQuery({
    queryKey: [
      "events",
      currentLocation?.id,
      partyId,
      viewType,
      selectedDateKey,
    ],
    enabled: !!partyId && !!currentLocation?.id,
    queryFn: () => {
      return EventRepository.get({
        party_id: partyId,
        location_id: currentLocation?.id,
        start_time: selectedDate.startOf(viewType).valueOf(),
        end_time: selectedDate.endOf(viewType).valueOf(),
        include_all_fields: false,
        exclude_expired_reservations: true,
      })
        .then((res) => res.json())
        .then((data) => {
          const appointments = data
            ? data.map((appointment) => ({
                ...appointment,
                products: appointment.products?.map((product) => ({
                  ...product,
                  ref: product.ref || v4(),
                })),
              }))
            : [];

          const events = appointments.flatMap((appointment) => {
            return (
              appointment.products?.map((prod) => {
                const event = transformServerEventToEventItem({
                  ...prod,
                  ...(appointment.type === "RESERVATION"
                    ? {
                        start_time: appointment.start_time,
                        end_time: appointment.end_time,
                      }
                    : {}),
                  status: appointment.status,
                });
                event.id = appointment.id;
                event.type = appointment.type ?? "APPOINTMENT";
                event.customerName = appointment.customer?.full_name ?? "";
                event.isPublic = appointment.source === "SHOP_WEBSITE";
                event.reason = appointment.reason;
                return event;
              }) ?? []
            );
          });

          return { events, appointments };
        });
    },
  });

  return {
    data: data || {
      events: [],
      appointments: [],
    },
    isLoading,
    isFetching,
  };
}
