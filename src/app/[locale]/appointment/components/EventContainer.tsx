import { useEffect } from "react";
import { useDrag } from "react-dnd";
import AppointmentEventBox from "src/app/[locale]/appointment/components/EventBox";
import AppointmentReservationBox from "src/app/[locale]/appointment/components/ReservationBox";
import { IEvent } from "src/models/Scheduler";

interface EventContainerProps {
  item: IEvent;
  isEditing?: boolean;
  onEndTimeChange?: (endTime: number) => void;
  onClick?: () => void;
  width?: number | string;
  showIcons?: boolean;
}

const EventContainer = ({
  item,
  isEditing = false,
  onEndTimeChange,
  onClick,
  width,
  showIcons = true,
}: EventContainerProps) => {
  const [{ isDragging }, drag] = useDrag({
    type: "event",
    item,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  useEffect(() => {
    const calendarTable = document.getElementById(
      "calendarTable"
    ) as HTMLStyleElement;
    if (isDragging) {
      if (!calendarTable.classList.contains("dragging")) {
        calendarTable.classList.add("dragging");
      }
    } else {
      if (calendarTable.classList.contains("dragging")) {
        calendarTable.classList.remove("dragging");
      }
    }
  }, [isDragging]);

  return (
    <>
      <li
        ref={isEditing ? drag : undefined}
        style={{
          zIndex: isEditing ? (isDragging ? 0 : 2) : 1,
          width: `${(100 * item.widthMultiNum) / item.overlapNum}%`,
          position: "absolute",
          left: `${(100 * (item.position - 1)) / item.overlapNum}%`,
          paddingRight: 4,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {item.type === "APPOINTMENT" ? (
          <AppointmentEventBox
            event={item}
            heightStep={24}
            heightPadding={-3}
            isEditing={isEditing}
            onEndTimeChange={onEndTimeChange}
            onClick={onClick}
            showIcons={showIcons}
          />
        ) : (
          <AppointmentReservationBox
            event={item}
            heightStep={24}
            heightPadding={-3}
            isEditing={isEditing}
            onEndTimeChange={onEndTimeChange}
            onClick={onClick}
          />
        )}
      </li>
    </>
  );
};

export default EventContainer;
