import classNames from "classnames";
import { Dayjs } from "dayjs";
import useMergedState from "rc-util/lib/hooks/useMergedState";
import {
  Fragment,
  ReactElement,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import ChevronLeft from "src/components/icons/ChevronLeft";
import ChevronRight from "src/components/icons/ChevronRight";
import generateConfig from "src/utilities/dateGenerateConfig";
import tw, { styled } from "twin.macro";

interface AppHorizontalDatePickerProps {
  className?: string;
  pickerValue?: Dayjs;
  min?: Dayjs;
  max?: Dayjs;
  onPickerValueChange?: (pickerValue: Dayjs) => void;
  value?: Dayjs;
  onChange?: (value: Dayjs) => void;
  disabledDate?: (date: Dayjs) => boolean;
  showWeeks?: number;
  showNav?: boolean;
  showDays?: boolean;
  showHeader?: boolean;
  dateRender?: (props: HorizontalDateProps) => ReactElement;
  dayRender?: (day: string) => ReactElement;
}

const UnMemoAppHorizontalDatePicker = ({
  className,
  pickerValue,
  value,
  onChange,
  min,
  max,
  disabledDate,
  onPickerValueChange,
  showWeeks = 1,
  showNav = true,
  dateRender,
  showDays = false,
  dayRender,
  showHeader = true,
}: AppHorizontalDatePickerProps) => {
  // Handle show days
  const days = useMemo(() => {
    if (showDays) {
      return generateConfig.locale.getShortWeekDays?.("en") ?? [];
    }

    return [];
  }, [showDays]);

  // Handle picker value and show dates
  const [mergedPickerValue, setMergedPickerValue] = useMergedState(
    () => pickerValue ?? value ?? generateConfig.getNow(),
    {
      value: pickerValue,
      onChange: onPickerValueChange,
    }
  );

  const [dates, setDates] = useState<Dayjs[]>([]);

  const calendarTitle = useMemo(() => {
    const data = dates.reduce<{ months: string[]; years: string[] }>(
      (data, date) => {
        const month = date.format("MMMM");
        if (!data.months.includes(month)) {
          data.months.push(month);
        }

        const year = date.format("YYYY");
        if (!data.years.includes(year)) {
          data.years.push(year);
        }

        return data;
      },
      {
        years: [],
        months: [],
      }
    );

    if (data.months.length > data.years.length) {
      return `${data.months.join(" - ")} ${data.years[0]}`;
    }

    return data.months
      .map((month, index) => `${month} ${data.years[index]}`)
      .join(" - ");
  }, [dates]);

  const nextWeek = () => {
    setMergedPickerValue((current) => current.clone().add(showWeeks, "week"));
  };

  const prevWeek = () => {
    setMergedPickerValue((current) =>
      current.clone().add(-1 * showWeeks, "week")
    );
  };

  useEffect(() => {
    const startDateOfWeek = generateConfig.locale.getWeekFirstDate(
      "en",
      mergedPickerValue
    );

    setDates(
      Array(7 * showWeeks)
        .fill(null)
        .map((_, index) => {
          return startDateOfWeek.clone().add(index, "day");
        })
    );
  }, [mergedPickerValue, showWeeks]);

  // Handle value
  const [mergedValue, setMergedValue] = useMergedState(
    () => value ?? generateConfig.getNow(),
    {
      value,
      onChange,
    }
  );

  const isDateSelected = (date: Dayjs) => {
    return mergedValue
      ? mergedValue.clone().startOf("day").isSame(date.clone().startOf("day"))
      : false;
  };

  useEffect(() => {
    setMergedPickerValue(mergedValue);
  }, [mergedValue]);

  // Handle date disabled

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
        result = result || disabledDate(date);
      }

      return result;
    },
    [min, max, disabledDate]
  );

  // Handle nav
  const navButtonVisible = useMemo(() => {
    return {
      prev: min
        ? mergedPickerValue
            .clone()
            .startOf("week")
            .isAfter(min.clone().startOf("week"))
        : true,
      next: max
        ? mergedPickerValue
            .clone()
            .startOf("week")
            .isBefore(max.clone().startOf("week"))
        : true,
    };
  }, [mergedPickerValue, min, max, showNav]);

  return (
    <div className={classNames(className, "font-nunito")}>
      {showHeader && (
        <h6 className="text-center text-2xl font-bold mb-4">{calendarTitle}</h6>
      )}
      <div className="flex items-center">
        {showNav && (
          <NavButton
            className={navButtonVisible.prev ? "visible" : "invisible"}
            onClick={prevWeek}
          >
            <ChevronLeft />
          </NavButton>
        )}
        <div className="flex-1 grid grid-cols-7 gap-[6px] px-4">
          {showDays &&
            days.map((day) => (
              <Fragment key={day}>
                {dayRender ? dayRender(day) : <div>{day}</div>}
              </Fragment>
            ))}
          {dates.map((date, index) => {
            const dateProps: HorizontalDateProps = {
              date,
              selected: isDateSelected(date),
              onClick: setMergedValue,
              disabled: getDisabledDate(date),
            };

            return (
              <Fragment key={index}>
                {dateRender ? dateRender(dateProps) : <Date {...dateProps} />}
              </Fragment>
            );
          })}
        </div>
        {showNav && (
          <NavButton
            className={navButtonVisible.next ? "visible" : "invisible"}
            onClick={nextWeek}
          >
            <ChevronRight />
          </NavButton>
        )}
      </div>
    </div>
  );
};

const AppHorizontalDatePicker = memo(UnMemoAppHorizontalDatePicker);

export default AppHorizontalDatePicker;

const NavButton = styled.div`
  ${tw`inline-flex justify-center items-center cursor-pointer`}
  ${tw`w-9 h-9 rounded-full border border-neutral-500`}
  ${tw`transition-colors duration-300 hover:border-primary-green-100 hover:text-primary-green-100`}
`;

export interface HorizontalDateProps {
  date: Dayjs;
  disabled?: boolean;
  selected?: boolean;
  onClick?: (date: Dayjs) => void;
}

const Date = ({ date, selected, disabled, onClick }: HorizontalDateProps) => {
  const handleClick = () => {
    if (disabled) {
      return;
    }

    onClick?.(date);
  };

  return (
    <div
      className={classNames(
        "flex flex-col gap-1 items-center group",
        "border py-3 rounded-lg",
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
          "text-neutral-300 text-xs",
          selected
            ? "text-white"
            : disabled
            ? "text-neutral-400"
            : "text-neutral-300 group-hover:text-primary-green-100"
        )}
      >
        {date.format("ddd")}
      </span>
      <span
        className={classNames(
          "text-base",
          selected
            ? "text-white font-bold"
            : disabled
            ? "text-neutral-400"
            : "text-neutral-100 group-hover:text-primary-green-100"
        )}
      >
        {date.date()}
      </span>
    </div>
  );
};
