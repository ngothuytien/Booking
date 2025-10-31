import { RightOutlined } from "@ant-design/icons";
import { VerticalScrollBar } from "@ez-kits/scrollbar-react";
import { Grid } from "antd";
import classNames from "classnames";
import dayjs, { Dayjs } from "dayjs";
import { useMemo, useRef } from "react";
import AppointmentEventBox from "src/app/[locale]/appointment/components/EventBox";
import AppointmentReservationBox from "src/app/[locale]/appointment/components/ReservationBox";
import AppDrawer from "src/components/base/AppDrawer";
import AppPopover from "src/components/base/AppPopover";
import useOnClickOutside from "src/hooks/useOnClickOutside";
import { useToggle } from "src/hooks/useToggle";
import { IEvent, IStaff } from "src/models/Scheduler";
import { formatDuration } from "src/utilities/dateTime";
import { twMerge } from "tailwind-merge";

interface SchedulerSquareCellProps {
  events: IEvent[];
  date?: Dayjs;
  showDate?: boolean;
  onViewDayView?: (date: Dayjs, staff?: IStaff) => void;
  onEventClick?: (event: IEvent) => void;
  eventsToShow?: number;
}

const SchedulerSquareCell = ({
  events,
  date,
  showDate = true,
  onViewDayView,
  onEventClick,
  eventsToShow = 3,
}: SchedulerSquareCellProps) => {
  const {
    state: shouldShowScrollBar,
    on: showScrollBar,
    off: hideScrollBar,
  } = useToggle();
  const scrollBarContainerRef = useRef<HTMLDivElement>(null);
  const slicedEvents = useMemo(() => events.slice(0, eventsToShow), [events]);

  // Handle show all events
  const { sm } = Grid.useBreakpoint();
  const {
    state: popoverOpened,
    off: closePopover,
    on: openPopover,
  } = useToggle();

  const shouldShowAll = slicedEvents.length < events.length;

  const [, setPopoverContainerRef] = useOnClickOutside(() => {
    if (popoverOpened) {
      hideScrollBar();
      setTimeout(() => {
        closePopover();
      }, 200);
    }
  });

  const box = (
    <div
      className={classNames(
        "absolute inset-0 flex flex-col",
        popoverOpened && "shadow-lg z-10",
        shouldShowAll && "pb-9"
      )}
    >
      {date && showDate ? (
        <span className="text-lg font-bold px-2 pb-1">{date.get("date")}</span>
      ) : null}
      <div className="w-full flex-1 overflow-hidden space-y-[1px]">
        {slicedEvents.map((event) => {
          if (event.type === "APPOINTMENT") {
            return (
              <AppointmentEventBox
                key={`${event.id}-${event.ref}`}
                event={event}
                calculateHeight={false}
                onClick={() => {
                  onEventClick?.(event);
                }}
                showCustomerName={false}
              />
            );
          } else {
            return (
              <AppointmentReservationBox
                key={`${event.id}-${event.ref}`}
                event={event}
                calculateHeight={false}
                onClick={() => {
                  onEventClick?.(event);
                }}
              />
            );
          }
        })}
      </div>

      {shouldShowAll && (
        <div
          className="py-[10px] text-2xs text-center text-neutral-300 cursor-pointer absolute bottom-0 w-full"
          onClick={() => {
            console.log("Oke");

            openPopover();
          }}
        >
          {events.length} appointments <RightOutlined />
        </div>
      )}
    </div>
  );

  if (!shouldShowAll) {
    return box;
  }

  const listTitle = date ? (
    <h5
      className={twMerge(
        "text-base sm:-mt-1 sm:-mx-3 sm:border-b sm:border-neutral-500 font-bold sm:pb-2 sm:px-5 cursor-pointer",
        "flex items-center gap-x-1",
        "justify-between sm:justify-start"
      )}
      onClick={() => onViewDayView?.(date)}
    >
      {date.format("ddd, DD MMM")}
      <RightOutlined className="text-base text-neutral-300" />
    </h5>
  ) : null;

  const listEvents = (
    <div
      ref={scrollBarContainerRef}
      className="h-[calc(100%-20px)] overflow-auto -mx-3 px-3 no-scrollbar"
    >
      {shouldShowScrollBar && (
        <VerticalScrollBar
          container={scrollBarContainerRef}
          className="w-2 rounded bg-neutral-400"
        />
      )}
      <div className="space-y-1">
        {events.map((event) => {
          const serviceOrReason =
            event.type === "APPOINTMENT" ? event.service : event.reason;
          return (
            <div
              key={`${event.id}-${event.ref}`}
              className="py-3 px-2 cursor-pointer flex gap-3"
              onClick={() => {
                if (sm) {
                  closePopover();
                }
                onEventClick?.(event);
              }}
            >
              <div className="w-[70px] self-center">
                <p className="font-bold text-base">
                  {dayjs(event.startTime).format("HH:mm")}
                </p>
                <p className="text-sm font-normal text-neutral-300">
                  {event.startTime &&
                    event.endTime &&
                    formatDuration(
                      Math.floor((event.endTime - event.startTime) / 1000) / 60,
                      false
                    )}
                </p>
              </div>
              <div
                className="flex flex-col flex-1 justify-center border-l-4 pl-4"
                style={{ borderColor: event.color }}
              >
                <h6 className="text-base text-neutral-100 font-normal line-clamp-1">
                  {event.type === "APPOINTMENT"
                    ? event.customerName || "Walk-in Client"
                    : "Block Time"}
                </h6>
                {serviceOrReason ? (
                  <span className="text-neutral-300 text-sm">
                    {serviceOrReason}
                  </span>
                ) : null}
              </div>
              <RightOutlined className="text-base text-neutral-300" />
            </div>
          );
        })}
      </div>
    </div>
  );

  if (sm) {
    return (
      <AppPopover
        content={
          <div
            ref={setPopoverContainerRef}
            className="-my-3 -ml-2 -mr-3 p-3 pl-2 w-[300px] h-[266px]"
          >
            {listTitle}
            {listEvents}
          </div>
        }
        placement="rightTop"
        open={popoverOpened}
        afterOpenChange={(visible) => {
          visible ? showScrollBar() : hideScrollBar();
        }}
        trigger={["click"]}
        onOpenChange={(visible) => {
          !visible && hideScrollBar();
        }}
      >
        {box}
      </AppPopover>
    );
  }

  return (
    <>
      <AppDrawer open={popoverOpened} title={listTitle} onClose={closePopover}>
        <div className="-mx-5 -my-5 px-3">{listEvents}</div>
      </AppDrawer>
      {box}
    </>
  );
};

export default SchedulerSquareCell;
