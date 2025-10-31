import dayjs from "dayjs";
import CheckoutRepository from "src/app/[locale]/checkout/repositories/CheckoutRepository";
import { Location } from "src/models/Location";

export default function fetchTransitions({
  partyId,
  currentLocation,
  type,
  timeStart,
  timeEnd,
  searchText,
}: {
  partyId?: string;
  currentLocation?: Location;
  type: string;
  timeStart?: Date;
  timeEnd?: Date;
  searchText?: string | "";
}) {
  let end_time = dayjs().endOf("days").valueOf();
  let start_time = dayjs().subtract(7, "days").startOf("days").valueOf();
  if (type == "last4Weeks") {
    start_time = dayjs().subtract(4, "weeks").startOf("days").valueOf();
  } else if (type == "custom") {
    start_time = dayjs(timeStart?.getTime()).startOf("days").valueOf();
    end_time = dayjs(timeEnd?.getTime()).endOf("days").valueOf();
  }

  const time_offset = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const defaultParam = {
    party_id: partyId || process.env.NEXT_PUBLIC_PARTY_ID,
    location_id: currentLocation?.id,
    page: 0,
    end_time,
    start_time,
    customer: searchText,
    time_offset,
  };
  const convertDate = (date: number) => {
    const newDate = new Date(date);
    return `${newDate.toLocaleDateString("en-US", {
      day: "numeric",
    })} ${newDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    })}`;
  };
  return CheckoutRepository.transactions({
    ...defaultParam,
  })
    .then((res) => {
      return res.json();
    })
    .then((data) => {
      return data.map((it) => {
        it.key = convertDate(new Date(it.group).getTime());
        it.date = new Date(it.group).getTime();
        return it;
      });
    })
    .catch((error) => {
      return null;
    });
}
