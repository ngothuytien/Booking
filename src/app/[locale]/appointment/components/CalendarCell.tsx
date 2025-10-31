import classNames from "classnames";
import { ReactNode } from "react";
import { useDrop } from "react-dnd";
import CalendarMenu, { Overlay } from "src/components/Scheduler/CalendarMenu";
import useScheduler from "src/hooks/useScheduler";
import { useToggle } from "src/hooks/useToggle";
import { useWindowSize } from "src/hooks/useWindowSize";
import { EventType, IEvent, PickerType } from "src/models/Scheduler";
import EventContainer from "./EventContainer";

interface CalendarCellProps {
  events: IEvent[];
  moveEvent?: (item: IEvent) => void;
  onSelect?: (type: EventType) => void;
  onEventClick?: (event: IEvent) => void;
  children?: ReactNode;
}

const CalendarCell = ({
  events,
  onEventClick,
  moveEvent,
  onSelect,
  children,
}: CalendarCellProps) => {
  const {
    editingAppointmentId,
    isEditing,
    selectedStaff,
    staffs,
    type,
    updateDraftAppointment,
  } = useScheduler();
  const { state: menuOpened, change: setMenuOpened } = useToggle();
  const { width } = useWindowSize();
  const sm = width >= 576;

  const handleSelectOptions = (option: EventType) => {
    setMenuOpened(false);
    onSelect && onSelect(option);
  };
  const [{ isOver, isOverCurrent }, droper] = useDrop({
    accept: "event",
    drop: (item: IEvent) => {
      const calendarTable = document.getElementById(
        "calendarTable"
      ) as HTMLStyleElement;
      if (calendarTable.classList.contains("dragging")) {
        calendarTable.classList.remove("dragging");
      }
      moveEvent?.(item);
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      isOverCurrent: monitor.isOver({ shallow: true }),
    }),
  });

  const handleChangeEventTime = (inputEvent: IEvent, endTime: number) => {
    updateDraftAppointment((appointment) => {
      return {
        ...appointment,
        products: appointment?.products?.map((product) => {
          return product.ref === inputEvent.ref
            ? {
                ...product,
                end_time: endTime,
              }
            : product;
        }),
      };
    });
  };

  return (
    <div
      ref={droper}
      className={classNames(
        "absolute inset-0",
        (isOver || isOverCurrent) && "border border-primary-green-100"
      )}
    >
      {menuOpened && <Overlay />}

      <CalendarMenu
        items={[
          {
            title: "NEW APPOINTMENT",
            onClick: () => handleSelectOptions("APPOINTMENT"),
          },
          {
            title: "ADD BLOCK TIME",
            onClick: () => handleSelectOptions("RESERVATION"),
          },
        ]}
        placement={
          !sm ||
          (type === PickerType.DATE &&
            (selectedStaff || !staffs?.length || staffs?.length < 2))
            ? "top"
            : "right"
        }
        opened={menuOpened}
        change={(state) => (isEditing ? undefined : setMenuOpened(state))}
      >
        <div className="absolute inset-0">
          {events && events.length > 0 && (
            <ul className="list-none p-0 m-0 flex gap-x-1 w-full absolute top-0">
              {events.map((item: IEvent, index: number) => (
                <EventContainer
                  key={`${index}`}
                  item={item}
                  isEditing={item.id === editingAppointmentId && isEditing}
                  onClick={() => {
                    onEventClick?.(item);
                  }}
                  onEndTimeChange={(endTime) =>
                    handleChangeEventTime(item, endTime)
                  }
                />
              ))}
            </ul>
          )}
          <div
            className={classNames(
              "absolute rounded inset-0 flex items-center justify-center font-bold text-neutral-100",
              menuOpened && "z-30 bg-white"
            )}
          >
            {menuOpened && children}
          </div>
        </div>
      </CalendarMenu>
    </div>
  );
};

export default CalendarCell;
