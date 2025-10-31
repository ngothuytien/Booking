"use client";
import { VerticalScrollBar } from "@ez-kits/scrollbar-react";
import { Empty } from "antd";
import classNames from "classnames";
import dayjs from "dayjs";
import { useRouter } from "next-intl/client";
import { useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import useCheckout from "src/app/[locale]/checkout/context/useCheckout";
import useFetchCheckouts from "src/app/[locale]/checkout/hooks/useFetchCheckouts";
import AppMainLoading from "src/components/AppMainLoading";
import AppEmpty from "src/components/base/AppEmpty";
import { AppInputSearch } from "src/components/base/AppInput";
import AppTabs, { AppTabPane } from "src/components/base/AppTabs";
import { useWindowSize } from "src/hooks/useWindowSize";
import { ServerEvent } from "src/models/Scheduler";
import { formatCurrency } from "src/utilities/number";

const AppointmentsList = () => {
  const [searchText, setSearchText] = useState("");
  const [isClickTab, setIsClickTab] = useState(false);
  const { selectTab, setReveravtionSelectId, setSelectTab } = useCheckout();
  const router = useRouter();

  const handleChangeTab = (tab: string) => {
    setSelectTab(tab);
    setIsClickTab(true);
    setReveravtionSelectId(undefined);
    router.push("/checkout");
  };

  return (
    <div className="text-center">
      <div className="px-4">
        <div className="text-left font-bold pb-4 md:hidden text-lg">
          <span>To Be Charged</span>
        </div>
        <div className="md:px-4 pb-4">
          <AppInputSearch
            placeholder={"Search by name, phone number or Booking ID"}
            value={""}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ height: "44px", backgroundColor: "#F3F5F8 !important" }}
          />
        </div>
      </div>

      <AppTabs
        onTabClick={(e) => handleChangeTab(e)}
        activeKey={selectTab}
        className={`
          [&>div]:before:hidden
          
          [&>div>div.ant-tabs-nav-wrap]:px-4
          [&>div>div.ant-tabs-nav-wrap]:md:px-8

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
        `}
        animated={{
          inkBar: isClickTab,
          tabPane: false,
        }}
      >
        <AppTabPane tab="Today" key="today">
          {selectTab == "today" && <ReservationItem searchText={searchText} />}
        </AppTabPane>
        <AppTabPane tab="Past" key="past">
          {selectTab == "past" && <ReservationItem searchText={searchText} />}
        </AppTabPane>
      </AppTabs>
    </div>
  );
};

export default AppointmentsList;

interface ReservationItemProps {
  selectedAppointmentId?: string | undefined;
  viewAppointment?: (serverEvent: ServerEvent | undefined) => void;
  searchText: string | "";
}

function ReservationItem({ searchText }: ReservationItemProps) {
  const {
    reveravtionSelectId,
    viewAppointment,
    setReveravtionSelectId,
    setIsOpenDetail,
    selectTab,
  } = useCheckout();
  const appointmentsListRef = useRef<HTMLDivElement>(null);
  const size = useWindowSize();

  const {
    reservations,
    queryState: { isLoading },
  } = useFetchCheckouts({ type: selectTab });

  const scrollToSection = (id: string | null) => {
    if (!id) {
      document.getElementById("list-appoiment")?.scrollTo({ top: 0 });
    } else {
      const section = document.getElementById(id);
      if (section) {
        section.scrollIntoView();
      }
    }
  };

  const searchParams = useSearchParams();
  useMemo(() => {
    if (
      !reveravtionSelectId &&
      size.width > 768 &&
      !searchParams.has("reservationId")
    ) {
      const selectReservation =
        reservations && reservations.length > 0 ? reservations[0] : undefined;
      setReveravtionSelectId(
        selectReservation ? selectReservation.id : undefined
      );
      viewAppointment(selectReservation);
      setIsOpenDetail(selectReservation != undefined);
      scrollToSection(null);
    }
  }, [selectTab, reservations, reveravtionSelectId]);

  // filter by search text
  const filterReservations = useMemo(() => {
    if (searchText.length > 0 && reservations) {
      return reservations?.filter((reservation) => {
        const idMatchSearchText = reservation?.code
          ?.toLowerCase()
          ?.includes(searchText.trim().toLowerCase());
        const nameClientMatchSearchText =
          reservation?.customer?.contact?.phone_number?.includes(
            searchText.trim().toLowerCase()
          );
        const phoneClientMatchSearchText = reservation?.customer?.full_name
          ?.toLowerCase()
          ?.includes(searchText.trim().toLowerCase());

        return (
          idMatchSearchText ||
          nameClientMatchSearchText ||
          phoneClientMatchSearchText
        );
      });
    }

    return reservations;
  }, [searchText, reservations]);

  const handleSelectAppointment = (id: string | undefined) => {
    const reservation = reservations?.find((item) => {
      return item.id == id;
    });
    setReveravtionSelectId(id);
    viewAppointment?.(reservation);
  };

  if (isLoading) {
    return <AppMainLoading state={true} />;
  }

  return (
    <div className="pt-1">
      {filterReservations != undefined && filterReservations.length > 0 ? (
        <div>
          <div className="gap-x-2 text-neutral-300 text-left text-[1rem] md:px-8 px-4">
            <span>Recent appointments</span>
          </div>
          <div
            className="overflow-auto no-scrollbar relative"
            ref={appointmentsListRef}
            id="list-appoiment"
          >
            <VerticalScrollBar
              container={appointmentsListRef}
              className="w-2 rounded bg-neutral-400 min-h-[35px]"
            />
            <div className="pt-2 md:px-8 px-4 md:h-[calc(100vh-200px)] h-[70vh]">
              {filterReservations.map((reservation) => (
                <div
                  key={reservation.id}
                  className={classNames(
                    "py-4 flex items-center gap-2 border-b border-neutral-400 cursor-pointer",
                    reveravtionSelectId == reservation.id && "bg-[#EDF3EE]"
                  )}
                  onClick={() => {
                    handleSelectAppointment(reservation.id);
                  }}
                  id={reservation.id}
                >
                  <div className="flex flex-col items-center w-[60px] space-y-[2px] h-18">
                    <span className="text-sm font-normal text-neutral-100">
                      {dayjs(reservation.start_time).format("MMM")}
                    </span>
                    <span className="text-xl font-bold text-neutral-100">
                      {dayjs(reservation.start_time).format("DD")}
                    </span>
                    <span className="text-sm font-normal text-neutral-100">
                      {dayjs(reservation.start_time).format("HH:mm")}
                    </span>
                  </div>

                  <div className={classNames("flex-1 space-y-3")}>
                    <div className="flex">
                      <div className="flex-initial text-left">
                        {reservation?.products?.map((item, index) => (
                          <div
                            key={item.id}
                            className={classNames(
                              "w-full border-l-4 pl-3 py-[2px] text-sm space-y-1 mt-2 mb-2"
                            )}
                            style={{
                              borderLeftColor: item.color,
                            }}
                          >
                            {index == 0 && (
                              <div className="leading-clamp-2 text-sm leading-5 text-[#011638]">
                                {reservation.customer?.full_name ??
                                  "Walk-in Client"}
                              </div>
                            )}
                            <div className="leading-clamp-2 text-sm text-[#99A2AF]">
                              {item.name}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex-auto text-right self-center">
                        <span className="text-base font-bold">
                          {formatCurrency(
                            reservation?.products?.reduce(
                              (total, obj) => (obj.price ?? 0) + total,
                              0
                            )
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <AppEmpty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          className="pt-10"
          description={
            <span className="text-neutral-200 text-sm">
              <p className="font-bold">Cart is empty</p>
              <span>Select items that you would like to add to the cart</span>
            </span>
          }
        />
      )}
    </div>
  );
}
