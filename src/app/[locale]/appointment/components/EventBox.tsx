"use client";

import classNames from "classnames";
import dayjs from "dayjs";
import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import { getAppointmentStatusColor } from "src/app/[locale]/appointment/utilities/status";
import AppButton from "src/components/base/AppButton";
import Global from "src/components/icons/Global";
import Heart from "src/components/icons/Heart";
import { useDebounceFn } from "src/hooks/useDebounceFn";
import { useDidUpdate } from "src/hooks/useDidUpdate";
import useResizable, { ResizableDirection } from "src/hooks/useResizable";
import { IEvent } from "src/models/Scheduler";
import {
  calculateHeightBaseOnMinute,
  calculateMinuteBaseOnHeight,
} from "src/utilities/dateTime";
import { twMerge } from "tailwind-merge";

interface AppointmentEventBoxProps {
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
  showCustomerName?: boolean;
  showIcons?: boolean;
}

const AppointmentEventBox = ({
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
  showCustomerName = true,
  showIcons = true,
}: AppointmentEventBoxProps) => {
  const {
    id,
    customerName,
    service,
    width,
    color,
    wishlist,
    startTime,
    endTime,
    isPublic,
    status,
  } = event;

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

  // Handle content visibility
  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [shouldShowIcons, setShouldShowIcons] = useState(false);

  const maxLines = useMemo(() => {
    if (!calculateHeight) {
      return 3;
    }

    return Math.round(height / heightStep);
  }, [calculateHeight, height, heightStep]);

  useEffect(() => {
    const contentEl = contentRef.current;
    const containerEl = containerRef.current;
    if (!contentEl || !containerEl) {
      return;
    }

    const handler = () => {
      if (maxLines > 1) {
        setShouldShowIcons(containerEl.clientWidth >= 127);
        return;
      }

      const smallContent =
        (containerEl.clientWidth ?? 0) - (contentEl.clientWidth ?? 0) > 40;

      setShouldShowIcons(smallContent);
      if (!smallContent) {
        contentEl.style.display = "-webkit-box";
      }
    };
    handler();

    const observer = new ResizeObserver(handler);
    observer.observe(contentEl);

    const containerObserver = new ResizeObserver(() => {
      contentEl.style.display = "inline-block !important";
    });
    containerObserver.observe(containerEl);

    return () => {
      observer.unobserve(contentEl);
      observer.disconnect();
      containerObserver.unobserve(containerEl);
      containerObserver.disconnect();
    };
  }, [maxLines]);

  return (
    <div
      id={String(id)}
      ref={(el) => {
        ref(el);
        containerRef.current = el;
      }}
      className={twMerge(
        "rounded pl-[6px] py-1 relative pointer-events-auto",
        isEditing && "border border-dashed border-neutral-300 cursor-move",
        editable && !isEditing && "cursor-pointer",
        maxLines === 1 && "py-[2px]",
        className
      )}
      style={{
        width,
        height: calculateHeight ? height : "auto",
        backgroundColor: isEditing
          ? "white"
          : getAppointmentStatusColor(status),
      }}
      onClick={(e) => {
        if (e.isDefaultPrevented()) {
          return;
        }
        onClick?.();
      }}
    >
      <span
        className="block w-[6px] h-full top-0 left-0 absolute rounded-l"
        style={{
          backgroundColor: color,
        }}
      />
      <div
        ref={contentRef}
        className={twMerge(
          "text-xs w-max-content max-w-full",
          maxLines === 1 && "line-clamp-1",
          maxLines === 2 && "line-clamp-2",
          maxLines > 2 && "line-clamp-4",
          "relative z-[1px] px-2"
        )}
      >
        <span className="font-bold">
          {startTimeDayjs.format(timeFormat)} -{" "}
          {mergedEndTimeDayjs.format(timeFormat)}
        </span>
        {maxLines > 1 ? <br /> : <>&nbsp;&nbsp;&nbsp;</>}
        <span className="font-bold">{service}</span>
        {maxLines > 2 ? <br /> : " • "}
        {showCustomerName && (
          <>
            <span>{customerName || "Walk-in Client"}</span>
          </>
        )}
      </div>
      <div
        className={twMerge(
          "flex gap-1 absolute top-1 right-2",
          maxLines === 1 && "top-[2px]"
        )}
      >
        {showIcons && shouldShowIcons && (
          <>
            {isPublic && (
              <AppButton
                icon={<Global className="!scale-50 !text-primary-green-100" />}
                shape="rounded"
                className={twMerge(
                  "!w-4 !h-4 !p-0 !flex items-center justify-center !border-white !bg-white"
                )}
              />
            )}
            {wishlist && (
              <AppButton
                icon={<Heart className="!scale-50 !text-danger-100" />}
                shape="rounded"
                className={twMerge(
                  "!w-4 !h-4 !p-0 !flex items-center justify-center !border-white !bg-white"
                )}
              />
            )}
          </>
        )}
      </div>
      <div
        className={classNames(
          "w-3 h-3 inline-block rounded-full cursor-row-resize",
          "absolute bottom-0 right-1/2 translate-x-1/2 translate-y-1/2",
          "border border-neutral-300 hover:border-white",
          "bg-white hover:bg-primary-green-100 z-3",
          !isEditing && "hidden"
        )}
        ref={handlerRef}
      />
    </div>
  );
};

export default AppointmentEventBox;
