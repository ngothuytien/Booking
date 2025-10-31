import classNames from "classnames";
import dayjs from "dayjs";
import { startTransition, useMemo, useState } from "react";
import Assets from "src/assets";
import { useDebounceFn } from "src/hooks/useDebounceFn";
import { useDidUpdate } from "src/hooks/useDidUpdate";
import useResizable, { ResizableDirection } from "src/hooks/useResizable";
import { IEvent } from "src/models/Scheduler";
import {
  calculateHeightBaseOnMinute,
  calculateMinuteBaseOnHeight,
} from "src/utilities/dateTime";
import { twMerge } from "tailwind-merge";

interface AppointmentReservationBoxProps {
  event: IEvent;
  isEditing?: boolean;
  className?: string;
  heightStep?: number;
  minuteStep?: number;
  heightPadding?: number;
  timeFormat?: string;
  onClick?: () => void;
  onEndTimeChange?: (endTime: number) => void;
  calculateHeight?: boolean;
  editable?: boolean;
}

const AppointmentReservationBox = ({
  event,
  isEditing,
  onClick,
  onEndTimeChange,
  className,
  timeFormat = "HH:mm",
  heightStep = 25,
  minuteStep = 15,
  heightPadding = 0,
  calculateHeight = true,
  editable = true,
}: AppointmentReservationBoxProps) => {
  const { id, width, startTime, endTime, reason } = event;
  const startTimeDayjs = dayjs(startTime);

  // Handle end time
  const [mergedEndTime, setMergedEndTime] = useState(endTime);
  const mergedEndTimeDayjs = dayjs(mergedEndTime);

  const { run: debounceEndTimeChange } = useDebounceFn(
    (newEndTime: number) => {
      onEndTimeChange?.(newEndTime);
    },
    { wait: 100 }
  );

  useDidUpdate(() => {
    if (mergedEndTime !== endTime) {
      setMergedEndTime(endTime);
    }
  }, [endTime]);

  // Handle height
  const [height, setHeight] = useState(() => {
    const duration = mergedEndTimeDayjs.diff(startTimeDayjs, "minute");

    return (
      calculateHeightBaseOnMinute(duration, minuteStep, heightStep) +
      heightPadding
    );
  });

  useDidUpdate(() => {
    const duration = mergedEndTimeDayjs.diff(startTimeDayjs, "minute");

    setHeight(
      calculateHeightBaseOnMinute(duration, minuteStep, heightStep) +
        heightPadding
    );
  }, [startTime, mergedEndTime]);

  // Handle resize
  const { ref, handlerRef } = useResizable({
    direction: [ResizableDirection.VERTICAL],
    onResize: (delta) => {
      // Update height
      let newHeight = delta.height - (delta.height % heightStep) + heightStep;
      newHeight = newHeight < heightStep ? heightStep : newHeight;

      // Calculate end time
      const duration = calculateMinuteBaseOnHeight(
        newHeight,
        heightStep,
        minuteStep
      );
      const newEndTime = startTimeDayjs.add(duration, "minute").valueOf();
      startTransition(() => {
        setMergedEndTime(newEndTime);
      });
      debounceEndTimeChange(newEndTime);
    },
  });

  // Render
  const maxLines = useMemo(() => {
    if (!calculateHeight) {
      return 3;
    }

    return Math.round(height / heightStep);
  }, [calculateHeight, height, heightStep]);

  return (
    <div
      id={String(id)}
      ref={ref}
      className={twMerge(
        "text-xs font-semibold relative py-[1px] px-2 ",
        isEditing && "border border-dashed border-neutral-300 cursor-move",
        editable && !isEditing && "cursor-pointer",
        className
      )}
      style={{
        width,
        height: calculateHeight ? height : "auto",
        background: isEditing
          ? "white"
          : `url(${Assets.Images.ReservationBox.src})`,
      }}
      onClick={(e) => {
        if (e.isDefaultPrevented()) {
          return;
        }
        onClick?.();
      }}
    >
      <div
        className={twMerge(
          maxLines === 1 && "line-clamp-1",
          maxLines === 2 && "line-clamp-2",
          maxLines > 2 && "line-clamp-3"
        )}
      >
        <span>
          {startTimeDayjs.format(timeFormat)} -{" "}
          {mergedEndTimeDayjs.format(timeFormat)}
        </span>
        {reason && <span className="ml-4">{reason}</span>}
      </div>

      {
        <div
          className={classNames(
            "w-3 h-3 inline-block rounded-full cursor-row-resize",
            "absolute bottom-0 right-1/2 translate-x-1/2 translate-y-1/2",
            "border border-neutral-300 hover:border-white",
            "bg-white hover:bg-primary-green-100",
            !isEditing && "hidden"
          )}
          ref={handlerRef}
        />
      }
    </div>
  );
};

export default AppointmentReservationBox;
