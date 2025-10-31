import { useQuery } from "@tanstack/react-query";
import { Empty } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import EventRepository from "src/app/[locale]/appointment/repositories/EventRepository";
import { ClientTransaction } from "src/app/[locale]/clients/models/Client";
import AppEmpty from "src/components/base/AppEmpty";
import Bank from "src/components/icons/Bank";
import BillSplit from "src/components/icons/BillSplit";
import Card from "src/components/icons/Card";
import Cash from "src/components/icons/Cash";
import Global from "src/components/icons/Global";
import useLocation from "src/hooks/useLocation";
import usePartyId from "src/hooks/usePartyId";
import { ServerEvent } from "src/models/Scheduler";
import { formatCurrency } from "src/utilities/number";
import { twMerge } from "tailwind-merge";

interface ClientDetailsPaymentsProps {
  transactions: ClientTransaction[];
}

const ClientDetailsPayments = ({
  transactions,
}: ClientDetailsPaymentsProps) => {
  const t = useTranslations();
  const partyId = usePartyId();
  const { currentLocation } = useLocation();

  const { data: bookingsMap } = useQuery({
    queryKey: [
      "reservations",
      partyId,
      currentLocation,
      // reservationIds,
      "clients",
    ] as const,
    // enabled: reservationIds.length > 0,
    initialData: {},
    queryFn: async (context): Promise<Record<string, ServerEvent>> => {
      return EventRepository.get({
        party_id: context.queryKey[1],
        location_id: context.queryKey[2]?.id,
        // "reservation ids": context.queryKey[3],
      })
        .then((data) => data.json())
        .then((bookings) => {
          return bookings.reduce<Record<string, ServerEvent>>(
            (acc, booking) => {
              acc[booking.id] = booking;

              return acc;
            },
            {}
          );
        });
    },
  });

  const sortedTransactions = useMemo(() => {
    return [...transactions].sort((a, b) => {
      const aDate = dayjs(`${a.payment_date} ${a.payment_time}`);
      const bDate = dayjs(`${b.payment_date} ${b.payment_time}`);
      return aDate.isBefore(bDate) ? 1 : aDate.isSame(bDate) ? 0 : -1;
    });
  }, [transactions]);

  return (
    <div>
      {transactions.length === 0 ? (
        <AppEmpty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <span className="text-neutral-200 text-sm">
              {t("client.payment_not_found")}
            </span>
          }
        />
      ) : (
        <>
          {sortedTransactions.map((transaction) => (
            <PaymentItem
              key={transaction.id}
              transaction={transaction}
              booking={bookingsMap[transaction.reservation_id]}
            />
          ))}
        </>
      )}
    </div>
  );
};

export default ClientDetailsPayments;

const PaymentItem = ({
  transaction,
  booking,
}: {
  transaction: ClientTransaction;
  booking?: ServerEvent;
}) => {
  console.log(booking);

  const isPaid = transaction.paid >= transaction.total;
  return (
    <div className="border-b border-neutral-400 last:border-b-0 flex gap-x-3 items-center py-3">
      <span className="w-9 h-9 bg-neutral-500 rounded-full text-neutral-300 flex items-center justify-center">
        {transaction.payment_method === "CASH" && <Cash className="text-lg" />}
        {transaction.payment_method === "CARD" && <Card className="text-lg" />}
        {transaction.payment_method === "BANK_TRANSFER" && (
          <Bank className="text-lg" />
        )}
        {transaction.payment_method === "SPLIT_PAYMENT" && (
          <BillSplit className="text-lg" />
        )}
      </span>

      <div className="space-y-[2px] flex-1">
        <h6 className="text-sm">
          {transaction.payment_date} - {transaction.payment_time}
        </h6>
        <span>
          {booking?.source === "SHOP_WEBSITE" && (
            <Global className="text-xs text-primary-green-100 mr-[6px]" />
          )}
          <span className="text-xs text-neutral-300">
            {transaction.staffs?.join(", ")}
          </span>
        </span>
      </div>

      <span
        className={twMerge(
          "inline-block px-[6px] rounded-3xl text-2xs font-bold h-5 !leading-5",
          isPaid
            ? "bg-primary-green-400 text-primary-green-100"
            : "bg-danger-400 text-danger-100"
        )}
      >
        {isPaid ? "Paid" : "Unpaid"}
      </span>

      <span className="inline-block min-w-[60px] text-base text-neutral-100 text-right font-bold">
        {formatCurrency(transaction.total || 0)}
      </span>
    </div>
  );
};
