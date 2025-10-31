"use client";

import { CaretDownOutlined } from "@ant-design/icons";
import classNames from "classnames";
import dayjs, { Dayjs } from "dayjs";
import useMergedState from "rc-util/lib/hooks/useMergedState";
import { memo, useCallback, useEffect, useState } from "react";
import AppButtonToggle, {
  AppButtonToggleProps,
  AppButtonToggleState,
} from "src/components/base/AppButtonToggle";
import AppHorizontalDatePicker, {
  HorizontalDateProps,
} from "src/components/base/AppHorizontalDatePicker";
import BaseCalendar, {
  BaseCalendarProps,
} from "src/components/base/BaseCalendar";
import ChevronLeft from "src/components/icons/ChevronLeft";
import ChevronRight from "src/components/icons/ChevronRight";
import tw, { styled } from "twin.macro";

export interface AppCalendarProps extends BaseCalendarProps {
  min?: Dayjs;
  max?: Dayjs;
  pickerValue?: Dayjs;
  onPickerValueChange?: (value: Dayjs) => void;
  showCalendarHeader?: boolean;
}

function UnMemoAppCalendar({
  min,
  max,
  pickerValue,
  disabledDate,
  onPickerValueChange,
  showCalendarHeader = false,
  ...props
}: AppCalendarProps) {
  const [mergedPickerValue, setMergedPickerValue] = useMergedState(
    () => min ?? dayjs(),
    {
      value: pickerValue,
      onChange: onPickerValueChange,
    }
  );

  const getDisabledDate = useCallback(
    (date: Dayjs) => {
      const currentDate = date.startOf("day");
      let result = false;

      if (min) {
        result = currentDate.isBefore(min.startOf("day"));
      }

      if (max) {
        result = result || currentDate.isAfter(max.startOf("day"));
      }

      if (disabledDate) {
        result = result && disabledDate(date);
      }

      return result;
    },
    [min, max, disabledDate]
  );

  // Handle nav
  const [navButtonVisible, setNavButtonVisible] = useState({
    prev: true,
    next: true,
  });

  const prevMonth = useCallback(() => {
    setMergedPickerValue((current) => {
      const prevMonth = current.clone().subtract(1, "month");

      if (
        min &&
        prevMonth.startOf("month").isBefore(min.clone().startOf("month"))
      ) {
        return current;
      }

      return prevMonth;
    });
  }, [min]);

  const nextMonth = useCallback(() => {
    setMergedPickerValue((current) => {
      const nextMonth = current.add(1, "month");
      if (max && nextMonth.endOf("month").isAfter(max.clone().endOf("month"))) {
        return current;
      }

      return nextMonth;
    });
  }, [max]);

  useEffect(() => {
    setNavButtonVisible({
      prev: min
        ? mergedPickerValue
            .clone()
            .startOf("month")
            .isAfter(min.clone().startOf("month"))
        : true,
      next: max
        ? mergedPickerValue
            .clone()
            .startOf("month")
            .isBefore(max.clone().startOf("month"))
        : true,
    });
  }, [mergedPickerValue, min, max]);

  // Handle show/hide half calendar
  const [showLessDay, setShowLessDay] = useState(false);

  const handleShowLessDayChange = (state: string) => {
    setShowLessDay(state === "less-days");
  };

  return (
    <div className="relative">
      <AppCalendarHeader
        pickerValue={mergedPickerValue}
        states={[
          {
            label: "Show Month",
            value: "less-days",
          },
          {
            label: "Less Days",
            value: "month",
          },
        ]}
        onStateChange={handleShowLessDayChange}
      />
      {showLessDay ? (
        <AppHorizontalDatePicker
          className="mt-3"
          disabledDate={getDisabledDate}
          dateRender={horizontalDateRender}
          dayRender={horizontalDayRender}
          pickerValue={mergedPickerValue}
          onPickerValueChange={setMergedPickerValue}
          value={props.value}
          onChange={props.onChange}
          showWeeks={2}
          showDays
          showNav={false}
          showHeader={false}
        />
      ) : (
        <>
          <NavButton
            className={navButtonVisible.prev ? "visible" : "invisible"}
            onClick={prevMonth}
          >
            <ChevronLeft />
          </NavButton>
          <StyledCalendar
            disabledDate={getDisabledDate}
            {...props}
            pickerValue={mergedPickerValue}
            onPickerValueChange={setMergedPickerValue}
            headerRender={() => null}
            fullscreen={false}
          />
          <NavButton
            className={navButtonVisible.next ? "visible" : "invisible"}
            position="right"
            onClick={nextMonth}
          >
            <ChevronRight />
          </NavButton>
        </>
      )}
    </div>
  );
}

const AppCalendar = memo(UnMemoAppCalendar);

export default AppCalendar;

export interface AppCalendarHeaderProps {
  pickerValue: Dayjs;
  states: AppButtonToggleState[];
  onStateChange?: AppButtonToggleProps["onStateChange"];
  showCalendarToggleState?: boolean;
}

const AppCalendarHeader = ({
  pickerValue,
  states,
  onStateChange,
  showCalendarToggleState = false,
}: AppCalendarHeaderProps) => {
  return (
    <div className="font-nunito mb-3 flex justify-center items-center">
      <span className="text-lg font-normal">
        {pickerValue.format("MMMM YYYY")}
      </span>
      {showCalendarToggleState && (
        <StyledButtonToggle
          states={states}
          onStateChange={onStateChange}
          icon={<CaretDownOutlined />}
        />
      )}
    </div>
  );
};

const horizontalDayRender = (day: string) => {
  return (
    <div className="text-center uppercase text-2xs text-neutral-300">{day}</div>
  );
};

const horizontalDateRender = ({
  date,
  disabled,
  selected,
  onClick,
}: HorizontalDateProps) => {
  const handleClick = () => {
    if (disabled) {
      return;
    }

    onClick?.(date);
  };

  return (
    <div
      className={classNames(
        "flex items-center justify-center group h-11 w-11 mx-auto",
        "py-3 rounded-full",
        !disabled &&
          !selected &&
          "transition-colors duration-300 hover:border-primary-green-100",
        disabled ? "cursor-default" : "cursor-pointer",
        selected
          ? "border-primary-green-100 bg-primary-green-100"
          : "border-neutral-400"
      )}
      onClick={handleClick}
    >
      <span
        className={classNames(
          "text-base",
          selected
            ? "text-white"
            : disabled
            ? "text-neutral-400"
            : "text-neutral-100 group-hover:text-primary-green-100"
        )}
      >
        {date.date().toString().padStart(2, "0")}
      </span>
    </div>
  );
};

const StyledButtonToggle = styled(AppButtonToggle)`
  ${tw`inline-flex items-center flex-row-reverse gap-1 border-neutral-400 !py-1 !px-3 !rounded-2xl`}
  span {
    ${tw`ml-0 text-sm text-neutral-200`}

    &.anticon {
      ${tw`text-neutral-300`}
    }
  }
`;

const NavButton = styled.div<{ position?: "left" | "right" }>((props) => [
  tw`absolute top-1/2 -translate-y-1/2 inline-flex justify-center items-center`,
  tw`py-2 rounded-full cursor-pointer`,
  tw`hover:drop-shadow-lg hover:text-primary-green-100 transition-colors duration-300`,
  props.position === "right" ? tw`right-0` : tw`left-0`,
]);

const StyledCalendar = styled(BaseCalendar)<{ showLessDay?: boolean }>`
  ${tw`px-3`}

  .ant-picker-body {
    ${({ showLessDay }) => (showLessDay ? tw`max-h-35 overflow-y-hidden` : "")}
  }

  .ant-picker-content {
    thead th {
      ${tw`text-2xs uppercase font-normal text-neutral-300`}
    }
  }

  .ant-picker-panel {
    ${tw`border-t-0`}
  }

  .ant-picker-cell {
    ${tw`text-neutral-400 text-base`}

    .ant-picker-cell-inner {
      ${tw`min-w-11 min-h-11 inline-flex items-center justify-center  before:hidden`}
    }

    &.ant-picker-cell-in-view {
      ${tw`text-neutral-100`}
    }

    .ant-picker-calendar-date-value {
      ${tw`
        min-w-8 min-h-8 inline-flex justify-center items-center
        duration-300 transition-all border border-transparent
      `}
    }

    .ant-picker-calendar-date-today {
      .ant-picker-calendar-date-value {
        ${tw`
          rounded-full
        `}
      }
    }

    &.ant-picker-cell-today:not(:hover):not(.ant-picker-cell-selected) {
      .ant-picker-calendar-date-value {
        ${tw`
          
          border-neutral-400 text-primary-green-100
        `}
      }
    }

    &.ant-picker-cell-disabled {
      ${tw`text-neutral-400 before:bg-transparent`}
    }
  }
`;
