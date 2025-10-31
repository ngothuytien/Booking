import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import CheckoutRepository from "src/app/[locale]/checkout/repositories/CheckoutRepository";
import useLocation from "src/hooks/useLocation";
import usePartyId from "src/hooks/usePartyId";

export default function useFetchTransitionsByDate({
  timeStart,
  timeEnd,
  searchText,
}: {
  timeStart?: Date;
  timeEnd?: Date;
  searchText?: string | "";
}) {
  const partyId = usePartyId();
  const { currentLocation } = useLocation();

  const start_time = dayjs(timeStart?.getTime()).startOf("days").valueOf();
  const end_time = dayjs(timeEnd?.getTime()).endOf("days").valueOf();

  const defaultParam = {
    party_id: partyId,
    location_id: currentLocation?.id,
    size: 100,
    page: 0,
    end_time,
    start_time,
  };

  // const queryTime
  let { data: transactionsList, refetch } = useQuery({
    queryKey: [
      "transitionsByDate",
      currentLocation?.id,
      partyId,
      start_time,
      end_time,
    ],
    queryFn: () => {
      return CheckoutRepository.post({
        ...defaultParam,
      })
        .then((res) => {
          return res.json();
        })
        .then((data) => {
          if (searchText && searchText.length > 0 && data.data) {
            return data.data
              ?.filter((reservation) => {
                const idMatchSearchText = reservation?.customer?.full_name
                  ?.toLowerCase()
                  .includes(searchText.trim().toLowerCase());
                const nameClientMatchSearchText =
                  reservation.customer?.contact?.phone_number?.includes(
                    searchText.trim()
                  );
                const emailClientMatchSearchText =
                  reservation.customer?.contact?.email?.includes(
                    searchText.trim()
                  );
                const phoneClientMatchSearchText = reservation.id
                  ?.toLowerCase()
                  .includes(searchText.trim().toLowerCase());

                return (
                  idMatchSearchText ||
                  nameClientMatchSearchText ||
                  phoneClientMatchSearchText ||
                  emailClientMatchSearchText
                );
              })
              .sort((a, b) => (b?.time_submit || 0) - (a?.time_submit || 0));
          }
          return data.data.sort(
            (a, b) => (b?.time_submit || 0) - (a?.time_submit || 0)
          );
        })
        .catch((error) => {
          return null;
        });
    },
  });

  return {
    refetch,
    transactionsList,
  };
}
