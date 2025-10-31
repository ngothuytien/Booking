"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import classNames from "classnames";
import dayjs from "dayjs";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import "react-date-range/dist/styles.css"; // main style file
import "react-date-range/dist/theme/default.css"; // theme css file
import {
  CheckoutItem,
  transactionSummaryItem,
} from "src/app/[locale]/checkout/models/Checkout";
import { PAYMENT_METHOD } from "src/app/[locale]/checkout/models/CheckoutPayment";
import CheckoutRepository from "src/app/[locale]/checkout/repositories/CheckoutRepository";
import fetchTransitions from "src/app/[locale]/transactions/hooks/fetchTransitions";
import AppMainLoading from "src/components/AppMainLoading";
import { AppInputSearch } from "src/components/base/AppInput";
import AppTabs, { AppTabPane } from "src/components/base/AppTabs";
import DateRange from "src/components/base/DateRange";
import Calendar from "src/components/icons/Calendar";
import ChevronRight from "src/components/icons/ChevronRight";
import useLocation from "src/hooks/useLocation";
import usePartyId from "src/hooks/usePartyId";
import { useWindowSize } from "src/hooks/useWindowSize";
import { formatCurrency } from "src/utilities/number";

const VerticalScrollBar = dynamic(
  () =>
    import("@ez-kits/scrollbar-react").then(({ VerticalScrollBar }) => ({
      default: VerticalScrollBar,
    })),
  { ssr: false }
);

interface TransactionsListProps {
  tab: string;
  searchText: string | "";
  dateSelect: number | 0;
  setDateSelect: (date: number) => void;
  setItemReceipt: (item: CheckoutItem | undefined) => void;
  setIsOpenReceipt: (isOpen: boolean) => void;
  setTab: (tab: string) => void;
  setSearchText: (searchText: string) => void;
  setListTransaction: (
    transactionList: CheckoutItem[] | null | undefined
  ) => void;
  isLoading: (isLoading: boolean) => void;
}

const TransactionsList = ({
  tab,
  searchText,
  dateSelect,
  setDateSelect,
  setItemReceipt,
  setIsOpenReceipt,
  setTab,
  setSearchText,
  setListTransaction,
  isLoading,
}: TransactionsListProps) => {
  const queryClient = useQueryClient();
  const handleChangeTab = async (tab: string) => {
    setItemReceipt(undefined);
    setIsOpenReceipt(false);
    setTab(tab);
    await queryClient.invalidateQueries({
      queryKey: ["transitionsByDate"],
    });
  };

  return (
    <div className="h-full">
      <div className="hidden md:block md:px-4 md:pb-4">
        <AppInputSearch
          placeholder={"Search by client or transactions id"}
          value={""}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ height: "44px", backgroundColor: "#F3F5F8 !important" }}
        />
      </div>
      <AppTabs
        className={`
          h-full
          [&>div]:before:hidden
          
          [&>div>div>div.ant-tabs-nav-list]:w-full mx-auto
          [&>div>div>div.ant-tabs-nav-list]:rounded-5xl
          [&>div>div>div.ant-tabs-nav-list]:bg-neutral-500
          [&>div>div>div.ant-tabs-nav-list]:!px-1
          [&>div>div>div.ant-tabs-nav-list]:h-[45px]
          
          [&>div>div>div>.ant-tabs-tab]:!text-base
          [&>div>div>div>.ant-tabs-tab]:!text-neutral-300
          [&>div>div>div>.ant-tabs-tab]:!justify-center
          
          [&>div>div>div>.ant-tabs-tab.ant-tabs-tab-active>.ant-tabs-tab-btn]:!text-neutral-100
          
          [&>div>div>div>.ant-tabs-tab]:!ml-0
          [&>div>div>div>.ant-tabs-tab]:!flex-1
          [&>div>div>div>.ant-tabs-tab]:!relative
          [&>div>div>div>.ant-tabs-tab]:!z-3
          
          [&>div>div>div>.ant-tabs-ink-bar]:bg-white
          [&>div>div>div>.ant-tabs-ink-bar]:rounded-full
          [&>div>div>div>.ant-tabs-ink-bar]:!h-[calc(100%-0.5rem)]
          [&>div>div>div>.ant-tabs-ink-bar]:top-1
          [&>div>div>div>.ant-tabs-ink-bar]:z-0

          [&>div.ant-tabs-content-holder>div.ant-tabs-content]:h-full
          [&>div.ant-tabs-content-holder>div.ant-tabs-content>div.ant-tabs-tabpane]:h-full
          [&>div>.ant-tabs-nav-wrap]:sm:pl-4
          [&>div>.ant-tabs-nav-wrap]:sm:pr-4
        `}
        animated={{
          inkBar: true,
          tabPane: true,
        }}
        onChange={(e) => handleChangeTab(e)}
      >
        <AppTabPane tab="Last 7 days" key="last7Days">
          {tab === "last7Days" && (
            <TransactionsListResult
              tab={tab}
              setDateSelect={setDateSelect}
              searchText={searchText}
              setListTransaction={setListTransaction}
              dateSelect={dateSelect}
              isLoading={isLoading}
            />
          )}
        </AppTabPane>
        <AppTabPane tab="Last 4 weeks" key="last4Weeks">
          {tab === "last4Weeks" && (
            <TransactionsListResult
              tab={tab}
              setDateSelect={setDateSelect}
              searchText={searchText}
              setListTransaction={setListTransaction}
              dateSelect={dateSelect}
              isLoading={isLoading}
            />
          )}
        </AppTabPane>
        <AppTabPane tab="Custom" key="custom">
          {tab === "custom" && (
            <TransactionsListResult
              tab={tab}
              setDateSelect={setDateSelect}
              searchText={searchText}
              setListTransaction={setListTransaction}
              dateSelect={dateSelect}
              isLoading={isLoading}
            />
          )}
        </AppTabPane>
      </AppTabs>
    </div>
  );
};

export default TransactionsList;

interface TransactionsListResultProps {
  tab: string;
  searchText: string;
  dateSelect: number | 0;
  setDateSelect: (date: number) => void;
  setListTransaction: (
    transactionList: CheckoutItem[] | null | undefined
  ) => void;
  isLoading: (isLoading: boolean) => void;
}

const TransactionsListResult = ({
  tab,
  searchText,
  dateSelect,
  setDateSelect,
  setListTransaction,
  isLoading,
}: TransactionsListResultProps) => {
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [tmpStartDate, setTmpStartDate] = useState(new Date());
  const [tmpEndDate, setTmpEndDate] = useState(new Date());
  const [isOpenCustomRange, setIsOpenCustomRaneg] = useState(false);
  const [dataList, setData] = useState<
    transactionSummaryItem[] | null | undefined
  >(null);
  const size = useWindowSize();
  const partyId = usePartyId();
  const { currentLocation } = useLocation();
  useEffect(() => {
    const fetchData = async () => {
      if (partyId) {
        const transactionsGroupList = await fetchTransitions({
          partyId: partyId,
          currentLocation: currentLocation,
          type: tab,
          timeStart: startDate,
          timeEnd: endDate,
          searchText: tab != "custom" ? searchText : "",
        });
        setData(transactionsGroupList);
      }
    };
    fetchData();
  }, [startDate, endDate, searchText, partyId, currentLocation?.id]);
  const queryClient = useQueryClient();
  const transactionListRef = useRef<HTMLDivElement>(null);

  useMemo(() => {
    if (dataList && dataList.length > 0 && size.width > 768) {
      setDateSelect(new Date(dataList[0].group).getTime());
    } else {
      setDateSelect(0);
    }
  }, [dataList]);

  // get data data detail by date when init
  const { data: transactionsList, isFetching } = useQuery({
    queryKey: [
      "transitionsByDate",
      currentLocation?.id,
      partyId,
      dateSelect,
      searchText,
    ],
    enabled:
      dataList !== null &&
      dataList !== undefined &&
      dataList.length > 0 &&
      currentLocation !== undefined &&
      partyId !== undefined,
    queryFn: async () => {
      return await CheckoutRepository.post({
        party_id: partyId,
        location_id: currentLocation?.id,
        size: 100,
        page: 0,
        end_time: dayjs(new Date(dateSelect)?.getTime())
          .endOf("days")
          .valueOf(),
        start_time: dayjs(new Date(dateSelect)?.getTime())
          .startOf("days")
          .valueOf(),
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
                  reservation?.customer?.contact?.phone_number?.includes(
                    searchText.trim()
                  );
                const emailClientMatchSearchText =
                  reservation?.customer?.contact?.email?.includes(
                    searchText.trim()
                  );
                const phoneClientMatchSearchText = reservation?.id
                  ?.toLowerCase()
                  .includes(searchText.trim().toLowerCase());
                const bookingIdMatchSearchText = reservation?.booking_id
                  ?.toLowerCase()
                  .includes(searchText.trim().toLowerCase());

                return (
                  idMatchSearchText ||
                  nameClientMatchSearchText ||
                  phoneClientMatchSearchText ||
                  emailClientMatchSearchText ||
                  bookingIdMatchSearchText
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

  // set loading icon
  useMemo(() => {
    if (!searchText) {
      isLoading(isFetching || !partyId);
    }
  }, [isFetching]);

  useMemo(() => {
    if (!dateSelect && size.width < 768) {
      return;
    }
    setListTransaction(transactionsList);
  }, [transactionsList]);

  const handleSelect = (range: any) => {
    setTmpStartDate(range.selection.startDate);
    setTmpEndDate(range.selection.endDate);
  };

  const convertDateToString = (date: Date) => {
    return `${date.toLocaleDateString("en-US", {
      day: "numeric",
    })} ${date.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    })}`;
  };

  if (isFetching && searchText != "") {
    return <AppMainLoading state={true} />;
  }

  return (
    <div className="h-full">
      {tab === "custom" && (
        <div className="min-h-[48px] sm:pl-4 sm:pr-4">
          <div
            className={classNames(
              "flex items-center text-right w-full text-neutral-100 cursor-pointer",
              "font-bold text-base border border-[#E6E8EB] rounded-lg w-full p-3"
            )}
            onClick={() => setIsOpenCustomRaneg(!isOpenCustomRange)}
          >
            <div className="font-bold text-base flex-none w-5/6 text-left">
              {`${convertDateToString(startDate)} - ${convertDateToString(
                endDate
              )}`}
            </div>
            <div className="text-xs flex-none w-1/6">
              <Calendar />
            </div>
          </div>
          <DateRange
            onChange={handleSelect}
            startDate={tmpStartDate}
            endDate={tmpEndDate}
            isOpen={isOpenCustomRange}
            onSelect={() => {
              // refetch();
              setStartDate(tmpStartDate);
              setEndDate(tmpEndDate);
              setIsOpenCustomRaneg(false);
            }}
          />
        </div>
      )}
      {dataList && dataList.length > 0 && (
        <div
          className={classNames(
            "ant-tabs-content-holder overflow-auto no-scrollbar pt-2"
          )}
          ref={transactionListRef}
        >
          <VerticalScrollBar
            container={transactionListRef}
            className="w-2 rounded bg-neutral-400 hidden md:block"
          />
          <div
            className={classNames(
              "sm:pl-4 sm:pr-4 md:h-[calc(100vh-250px)] h-[55vh] gap-[10px] flex flex-col",
              tab === "custom" && "md:h-[calc(100vh-300px)] h-[55vh]"
            )}
          >
            {dataList &&
              dataList.length > 0 &&
              dataList.map((transaction, index) => (
                <div
                  key={index}
                  className={classNames(
                    "flex flex-col items-start p-4 gap-2",
                    "border border-[#E6E8EB] rounded-lg w-full"
                  )}
                >
                  <div className="flex items-center text-right w-full text-neutral-100 py-3">
                    <div className="font-bold text-base flex-none w-3/6 text-left">
                      {transaction.key}
                    </div>
                    <div
                      className="text-xs flex-none w-3/6 cursor-pointer hover:text-[#4A8854] hover:decoration-1"
                      onClick={async () => {
                        await queryClient.invalidateQueries({
                          queryKey: ["transitionsByDate"],
                        });
                        setDateSelect(transaction.date || 0);
                      }}
                    >
                      Show list{" "}
                      <ChevronRight width={12} height={12} className="pl-1" />
                    </div>
                  </div>
                  {transaction.data &&
                    transaction.data.length > 0 &&
                    transaction.data.map((payment, paymentIndex) => (
                      <div
                        className="flex items-center text-right w-full py-3 text-neutral-200 border-b border-neutral-400"
                        key={paymentIndex}
                      >
                        <div className="text-sm flex-none w-3/6 text-left">
                          {["CASH", "CARD", "BANK_TRANSFER"].includes(
                            payment.method || ""
                          )
                            ? PAYMENT_METHOD[
                                payment.method as keyof typeof PAYMENT_METHOD
                              ]
                            : payment.method}
                        </div>
                        <div className="text-sm flex-none w-3/6 text-neutral-100">
                          {formatCurrency(payment.money || 0)}
                        </div>
                      </div>
                    ))}
                  <div className="flex items-center text-right w-full text-neutral-100 py-3">
                    <div className="text-sm flex-none w-3/6 text-left">
                      TOTAL
                    </div>
                    <div className="font-bold text-[15px] flex-none w-3/6">
                      {formatCurrency(transaction.total)}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
