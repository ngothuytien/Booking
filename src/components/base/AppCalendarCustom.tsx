import dayjs, { Dayjs } from "dayjs";
import { useEffect, useMemo, useState } from "react";
import ChevronLeft from "src/components/icons/ChevronLeft";
import ChevronRight from "src/components/icons/ChevronRight";
import generateConfig from "src/utilities/dateGenerateConfig";
import styled from "styled-components";
import { twMerge } from "tailwind-merge";
import tw from "twin.macro";

interface AppCalendarCustomProps {
  disabledDates: Dayjs[];
  selectedDate?: Dayjs;
  multiple?: boolean;
  calendarKey?: number;
  onChange: (dates: Dayjs[]) => void;
}

interface MonthDate {
  datetimestamp: number;
  date: Dayjs;
  isInCurrentMonth: boolean;
  isCurrentDay: boolean;
  isSelected: boolean;
  isDisable: boolean;
}

function AppCalendarCustom({
  disabledDates,
  selectedDate,
  multiple,
  calendarKey,
  onChange,
}: AppCalendarCustomProps) {
  const [generateDate, setGenerateDate] = useState<Dayjs>(
    selectedDate || dayjs()
  );

  const [monthDates, setMonthDates] = useState<MonthDate[]>([]);
  const [newSelectedDates, setNewSelectedDates] = useState<Dayjs[]>(
    selectedDate ? [selectedDate] : []
  );

  const weekDays = useMemo(() => {
    const shortWeekDays = generateConfig.locale.getShortWeekDays?.("en") ?? [];
    const weekFirstDay = generateConfig.locale.getWeekFirstDay("en");

    return shortWeekDays.map((_, index) => {
      return shortWeekDays[(index + weekFirstDay) % 7];
    });
  }, []);

  const generateMonthDates = (
    currentDate: Dayjs,
    selectedDates: Dayjs[],
    newSelectedDates: Dayjs[]
  ): MonthDate[] => {
    const startOfMonth = currentDate.startOf("month");
    const startDate = startOfMonth.startOf("week");
    const endDate = startDate.add(6 * 7 - 1, "day"); // Ensure 6 weeks (42 days)

    const dates: MonthDate[] = [];
    let day = startDate;

    while (day.isBefore(endDate) || day.isSame(endDate, "day")) {
      const isSelected = newSelectedDates.some((newSelectedDate) =>
        newSelectedDate.isSame(day, "day")
      );
      const isDisable =
        !isSelected && selectedDates.some((date) => date.isSame(day, "day"));

      dates.push({
        datetimestamp: day.valueOf(),
        date: day,
        isInCurrentMonth: day.month() === currentDate.month(),
        isCurrentDay: day.isSame(dayjs(), "day"),
        isDisable,
        isSelected,
      });
      day = day.add(1, "day");
    }

    return dates;
  };

  const prevMonth = () => {
    const prevCurrentDate = generateDate.subtract(1, "month");
    setGenerateDate(prevCurrentDate);
    setMonthDates(
      generateMonthDates(prevCurrentDate, disabledDates, newSelectedDates)
    );
  };

  const nextMonth = () => {
    const nextCurrentDate = generateDate.add(1, "month");
    setGenerateDate(nextCurrentDate);
    setMonthDates(
      generateMonthDates(nextCurrentDate, disabledDates, newSelectedDates)
    );
  };

  // Extracted function to calculate updatedDates
  const calculateUpdatedDates = (
    prevNewSelectedDates: Dayjs[],
    date: Dayjs,
    multiple?: boolean
  ) => {
    let updatedDates;

    if (multiple) {
      if (prevNewSelectedDates?.some((d) => d.isSame(date, "day"))) {
        updatedDates = prevNewSelectedDates.filter(
          (d) => !d.isSame(date, "day")
        );
      } else {
        updatedDates = [...prevNewSelectedDates, date];
      }
    } else {
      updatedDates = [date];
    }
    return updatedDates;
  };

  const calculateMonthDates = (updatedDates: Dayjs[]) => {
    const updatedMonthDates = monthDates.map((monthDate) => {
      const isSelected = updatedDates.some((newDate) =>
        newDate.isSame(monthDate.date, "day")
      );
      return { ...monthDate, isSelected };
    });

    return updatedMonthDates;
  };

  const selectDate = (date: Dayjs) => {
    setNewSelectedDates((prevState) => {
      const updatedDates = calculateUpdatedDates(prevState, date, multiple);

      // Update monthDates with the new selected dates
      const updatedMonthDates = calculateMonthDates(updatedDates);
      setMonthDates(updatedMonthDates);

      return updatedDates;
    });
  };

  useEffect(() => {
    onChange(newSelectedDates);
  }, [newSelectedDates]);

  useEffect(() => {
    const tempDates = selectedDate ? [selectedDate] : [];
    const tempGenerateDate = selectedDate || dayjs();

    setGenerateDate(tempGenerateDate);
    setNewSelectedDates(tempDates);

    setMonthDates(
      generateMonthDates(tempGenerateDate, disabledDates, tempDates)
    );
  }, [calendarKey]);

  return (
    <StyledAppCalendarCustom className="relative">
      <div className="max-w-sm w-full mx-auto xs:px-[15px]">
        <NavButton className="visible" onClick={prevMonth}>
          <ChevronLeft />
        </NavButton>

        <p className="text-lg font-normal text-center text-black mb-3">
          {generateDate.format("MMM YYYY")}
        </p>

        <div className="grid grid-cols-7 text-center">
          {weekDays?.map((day: string) => {
            return (
              <div
                key={day}
                className="text-xs uppercase font-normal text-neutral-300"
              >
                {day}
              </div>
            );
          })}
        </div>

        <div className="mt-4 xs:gap-y-[5px] sm:gap-px grid grid-cols-7 text-sm overflow-hidden">
          {monthDates?.map((date: MonthDate) => {
            return (
              <div className="bg-white text-center" key={date.datetimestamp}>
                <div
                  className={twMerge(
                    `custom-calendar-date mx-auto flex size-10 w-full items-center justify-center
                      p-2 cursor-pointer rounded`,
                    date.isInCurrentMonth ? "text-black" : "text-gray-400",
                    date.isSelected && "date-selected bg-primary-green-100",
                    date.isDisable &&
                      "disabled bg-gray-200 hover:bg-gray-200 text-white"
                  )}
                >
                  <div
                    onClick={() => !date.isDisable && selectDate(date.date)}
                    className={twMerge(
                      "custom-calendar-date-value text-base",
                      date.isCurrentDay && "today"
                    )}
                  >
                    {date.date.date()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <NavButton className="visible" position="right" onClick={nextMonth}>
          <ChevronRight />
        </NavButton>
      </div>
    </StyledAppCalendarCustom>
  );
}

const NavButton = styled.div<{ position?: "left" | "right" }>((props) => [
  tw`absolute top-1/2 -translate-y-1/2 inline-flex justify-center items-center`,
  tw`py-2 rounded-full cursor-pointer`,
  tw`hover:drop-shadow-lg hover:text-primary-green-100 transition-colors duration-300`,
  props.position === "right"
    ? tw`md:right-0 right-[-8px]`
    : tw`md:left-0 left-[-8px]`,
]);

const StyledAppCalendarCustom = styled.div`
  .custom-calendar-date {
    display: inline-flex;
    height: 2rem;
    width: 2rem;
    padding: 0;
    align-items: center;
    justify-content: center;
    border-radius: 8px;

    &.disabled,
    &.date-selected {
      .today {
        border: none;
        color: inherit;
      }
    }
  }
  .custom-calendar-date-value {
    display: inline-flex;
    height: 1.8rem;
    width: 1.8rem;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    border: 1px solid transparent;
    transition-property: all;
    transition-duration: 300ms;
  }

  .date-selected {
    color: white;
  }

  .today {
    border: 1px solid #e6e8eb;
    ${tw`text-primary-green-100`}
  }

  @media (min-width: 1536px) {
    .custom-calendar-date {
      height: 2.5rem;
      width: 2.5rem;
    }
    .custom-calendar-date-value {
      height: 2rem;
      width: 2rem;
    }
  }

  @media (hover: hover) and (pointer: fine) {
    .custom-calendar-date:not(.disabled):hover {
      ${tw`bg-primary-green-100`}
      color: white;

      .today {
        border: none;
        color: inherit;
      }
    }
  }
`;

export default AppCalendarCustom;
