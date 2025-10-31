import classNames from "classnames";
import dayjs from "dayjs";
import useMergedState from "rc-util/lib/hooks/useMergedState";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ChevronLeft from "src/components/icons/ChevronLeft";
import ChevronRight from "src/components/icons/ChevronRight";
import useOnSwipe from "src/hooks/useOnSwipe";
import tw, { styled } from "twin.macro";

export interface AppHorizontalTimePickerProps {
  value?: string;
  onChange?: (value: string) => void;
  pickerValue?: string;
  onPickerValueChange?: (value: string) => void;
  min?: string;
  max?: string;
  disabledTime?: (time: string) => boolean;
  format?: string;
  step?: number;
  showTimes?: number;
  className?: string;
  showFrom?: string;
  showTo?: string;
}

const AppHorizontalTimePicker = ({
  value,
  onChange,
  pickerValue,
  onPickerValueChange,
  min = "00:00",
  max = "23:59",
  disabledTime,
  format = "HH:mm",
  step = 1,
  showTimes = 5,
  className,
  showFrom = "00:00",
  showTo = "23:59",
}: AppHorizontalTimePickerProps) => {
  // Min max
  const minTime = useMemo(() => {
    return min ? dayjs(min, format) : undefined;
  }, [min, format]);

  const maxTime = useMemo(() => {
    return max ? dayjs(max, format) : undefined;
  }, [max, format]);

  // Handle show time
  const showFromTime = useMemo(() => {
    return showFrom ? dayjs(showFrom, format) : undefined;
  }, [showFrom, format]);

  const showToTime = useMemo(() => {
    return showTo ? dayjs(showTo, format) : undefined;
  }, [showTo, format]);

  // Handle picker value
  const [mergedPickerValue, setMergedPickerValue] = useMergedState(
    () => pickerValue ?? showFrom ?? "00:00",
    {
      value: pickerValue,
      onChange: onPickerValueChange,
    }
  );
  const [times, setTimes] = useState<string[]>([]);

  const pickerValueTime = useMemo(() => {
    return dayjs(mergedPickerValue, format);
  }, [mergedPickerValue, format]);

  const nextHours = useCallback(() => {
    const newPickerValueTime = pickerValueTime.add(step * showTimes, "minute");

    setMergedPickerValue(
      newPickerValueTime.isAfter(showToTime)
        ? showTo
        : newPickerValueTime.format(format)
    );
  }, [pickerValueTime, format, step, showTimes, showToTime]);

  const prevHours = useCallback(() => {
    const newPickerValueTime = pickerValueTime.add(
      step * showTimes * -1,
      "minute"
    );

    setMergedPickerValue(
      newPickerValueTime.isBefore(showFromTime)
        ? showFrom
        : newPickerValueTime.format(format)
    );
  }, [pickerValueTime, format, step, showTimes, showFromTime]);

  useEffect(() => {
    setTimes(
      Array(showTimes)
        .fill(null)
        .map((_, index) => {
          return pickerValueTime
            .clone()
            .add(index * step, "minute")
            .format(format);
        })
    );
  }, [pickerValueTime, format, step, showTimes]);

  useEffect(() => {
    if (pickerValueTime.isBefore(minTime) || pickerValueTime.isAfter(maxTime)) {
      setMergedPickerValue(min);
    }
  }, [minTime, maxTime]);

  // Handle value
  const [mergedValue, setMergedValue] = useMergedState(
    () => {
      return value ?? dayjs().format(format);
    },
    {
      value,
      onChange,
    }
  );

  const valueTime = useMemo(() => {
    return mergedValue ? dayjs(mergedValue, format) : undefined;
  }, [mergedValue, format]);

  const isTimeSelected = (time: string) => {
    return valueTime ? valueTime.isSame(dayjs(time, format)) : false;
  };

  // Handle time disabled
  const getDisabledTime = useCallback(
    (time: string) => {
      const dayjsTime = dayjs(time, format);

      let result = false;

      if (min) {
        result = dayjsTime.isBefore(minTime);
      }

      if (max) {
        result = result || dayjsTime.isAfter(maxTime);
      }

      if (disabledTime) {
        result = result && disabledTime(time);
      }

      return result;
    },
    [minTime, maxTime, disabledTime]
  );

  // Handle nav
  const navButtonVisible = useMemo(
    () => ({
      prev: showFromTime ? pickerValueTime.isAfter(showFromTime) : true,
      next: showToTime
        ? pickerValueTime.clone().add(step * showTimes, "minute") <= showToTime
        : true,
    }),
    [mergedPickerValue, showFromTime, showToTime]
  );

  // Handle swipe
  const listRef = useRef<HTMLDivElement>(null);

  useOnSwipe({
    target: listRef,
    right: prevHours,
    left: nextHours,
  });

  return (
    <div className={classNames(className, "flex items-center")}>
      <NavButton
        className={navButtonVisible.prev ? "visible" : "invisible"}
        onClick={prevHours}
      >
        <ChevronLeft />
      </NavButton>
      <div ref={listRef} className="flex-1 flex gap-1 px-4 overflow-auto">
        {times.map((time, index) => (
          <Time
            key={index}
            index={index}
            time={time}
            selected={isTimeSelected(time)}
            onClick={setMergedValue}
            disabled={getDisabledTime(time)}
          />
        ))}
      </div>
      <NavButton
        className={navButtonVisible.next ? "visible" : "invisible"}
        onClick={nextHours}
      >
        <ChevronRight />
      </NavButton>
    </div>
  );
};

export default AppHorizontalTimePicker;

const NavButton = styled.div`
  ${tw`justify-center items-center cursor-pointer hidden sm:inline-flex`}
  ${tw`w-9 h-9 min-w-9 rounded-full border border-neutral-500`}
  ${tw`transition-colors duration-300 hover:border-primary-green-100 hover:text-primary-green-100`}
`;

interface TimeProps {
  time: string;
  index: number;
  disabled?: boolean;
  selected?: boolean;
  onClick?: (date: string) => void;
}

const Time = ({ time, index, selected, disabled, onClick }: TimeProps) => {
  const handleClick = () => {
    if (disabled) {
      return;
    }

    onClick?.(time);
  };

  // Handle animation
  // const [animate, setAnimate] = useState("hide");

  // useEffect(() => {
  //   setTimeout(() => {
  //     setAnimate("show");
  //   }, 500);

  //   return () => {
  //     setAnimate("hide");
  //   };
  // }, [time]);

  return (
    <div
      // animate={animate}
      // initial={{ opacity: 0 }}
      // variants={{
      //   hide: { opacity: 0, transition: { duration: 0 } },
      //   show: {
      //     opacity: 1,
      //     transition: { duration: 0.3, delay: index * 0.01 },
      //   },
      // }}
      className={classNames(
        "flex-grow border py-2 px-4 rounded-5xl text-center transition-colors duration-300 border-neutral-400",
        !disabled && "cursor-pointer",
        selected
          ? "border-primary-green-100 bg-primary-green-100 text-white"
          : disabled
          ? "cursor-default text-neutral-400"
          : "hover:border-primary-green-100 hover:text-primary-green-100"
      )}
      onClick={handleClick}
    >
      {time}
    </div>
  );
};
