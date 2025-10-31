import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import ReservationRepository from "src/app/[locale]/checkout/repositories/ReservationRepository";
import useLocation from "src/hooks/useLocation";
import usePartyId from "src/hooks/usePartyId";
import { Location } from "src/models/Location";
import { ServerEvent } from "src/models/Scheduler";

interface UseFetchCheckoutsProps {
  type: string;
}

export default function useFetchCheckouts(
  { type }: UseFetchCheckoutsProps = { type: "today" }
) {
  const partyId = usePartyId();
  const { currentLocation } = useLocation();

  let startTime = dayjs().startOf("days").valueOf();
  let endTime = dayjs().endOf("days").valueOf();

  if (type == "past") {
    startTime = dayjs().subtract(2, "months").startOf("days").valueOf();
    endTime = dayjs().startOf("days").valueOf();
  }

  const defaultParam = {
    party_id: partyId,
    location_id: currentLocation?.id,
    end_time: endTime,
    start_time: startTime,
    exclude_expired_reservations: true,
  };

  // const queryTime
  let { data, isFetching, ...queryState } = useQuery({
    queryKey: ["reservations", currentLocation?.id, partyId, type],
    queryFn: () => {
      return ReservationRepository.get({
        ...defaultParam,
      })
        .then((res) => {
          return res.json();
        })
        .then((data) => {
          const reservations = data
            ?.filter((item) => {
              return (
                item.status != "PAID" &&
                item.status != "CANCELLED" &&
                item.status != "NO_SHOW" &&
                item.products != undefined &&
                item.products.length > 0 &&
                item.products[0].id != undefined
              );
            })
            .sort((a, b) => (b?.start_time || 0) - (a?.start_time || 0))
            .map((reservation): ServerEvent => {
              return {
                ...reservation,
                customer: reservation.customer
                  ? {
                      ...reservation.customer,
                      contact: reservation.customer?.contact
                        ? {
                            ...reservation.customer?.contact,
                            phone_number:
                              reservation.customer?.contact?.phone_number?.replace(
                                "+44",
                                "0"
                              ),
                          }
                        : undefined,
                    }
                  : null,
              };
            });
          return reservations;
        })
        .catch((error) => {
          return null;
        });
    },
  });

  return {
    reservations: data,
    isFetching,
    queryState,
  };
}

export async function useFetchAllCheckouts({
  partyId,
  currentLocation,
}: {
  partyId?: string;
  currentLocation?: Location;
  // type: string;
  // timeStart?: Date;
  // timeEnd?: Date;
  // searchText?: string | "";
}) {
  // const partyId = usePartyId();
  // const { currentLocation } = useLocation();

  const defaultParam = {
    party_id: partyId,
    location_id: currentLocation?.id,
    end_time: dayjs().endOf("days").valueOf(),
    start_date: dayjs().subtract(3, "months").startOf("days").valueOf(),
    exclude_expired_reservations: true,
  };

  // const queryTime
  const currentDate = new Date();
  const today = new Date(
    `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1)
      .toString()
      .padStart(2, "0")}-${currentDate.getDate()}`
  ).getTime();
  let data = await ReservationRepository.get({
    ...defaultParam,
  })
    .then((res) => {
      return res.json();
    })
    .then((data) => {
      const todayReservations = data
        ?.filter((item) => {
          return (
            item.start_time >= today &&
            item.status != "PAID" &&
            item.status != "CANCELLED" &&
            item.status != "NO_SHOW"
          );
        })
        .sort((a, b) => (b?.start_time || 0) - (a?.start_time || 0));

      const pastReservations = data
        ?.filter((item) => {
          return (
            item.start_time < today &&
            item.status != "PAID" &&
            item.status != "CANCELLED" &&
            item.status != "NO_SHOW"
          );
        })
        .sort((a, b) => (b?.start_time || 0) - (a?.start_time || 0));
      return {
        todayReservations,
        pastReservations,
      };
    })
    .catch((error) => {
      return null;
    });
  // let { data, isFetching } =
  // useQuery({
  //   queryKey: ["reservations", currentLocation?.id, partyId],
  //   queryFn: () => {
  //     return ReservationRepository.get({
  //       ...defaultParam,
  //     })
  //       .then((res) => {
  //         return res.json();
  //       })
  //       .then((data) => {
  //         const todayReservations = data
  //           ?.filter((item) => {
  //             return (
  //               item.start_time >= today &&
  //               item.status != "PAID" &&
  //               item.status != "CANCELLED" &&
  //               item.status != "NO_SHOW"
  //             );
  //           })
  //           .sort((a, b) => (b?.start_time || 0) - (a?.start_time || 0));

  //         const pastReservations = data
  //           ?.filter((item) => {
  //             return (
  //               item.start_time < today &&
  //               item.status != "PAID" &&
  //               item.status != "CANCELLED" &&
  //               item.status != "NO_SHOW"
  //             );
  //           })
  //           .sort((a, b) => (b?.start_time || 0) - (a?.start_time || 0));
  //         return {
  //           todayReservations,
  //           pastReservations,
  //         };
  //       })
  //       .catch((error) => {
  //         return null;
  //       });
  //   },
  // });

  return {
    todayData: data?.todayReservations,
    pastData: data?.pastReservations,
    // isFetching,
  };
}
