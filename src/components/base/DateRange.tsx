"use client";

import classNames from "classnames";
import { enUS } from "date-fns/locale";
import { DateRangePicker } from "react-date-range";
import AppButton from "src/components/base/AppButton";
import { twMerge } from "tailwind-merge";

interface DateRangeProps {
  startDate: Date;
  endDate: Date;
  isOpen?: boolean | false;
  onChange?: (range: any) => void;
  onSelect: () => void;
}

const DateRange = ({
  startDate,
  endDate,
  isOpen,
  onChange,
  onSelect,
}: DateRangeProps) => {
  return (
    <>
      {isOpen ? (
        <div className="date-range-container rounded-lg">
          <div
            className={classNames(
              "date-range-select",
              isOpen && "date-range-open"
            )}
          >
            <DateRangePicker
              ranges={[
                {
                  startDate: startDate ?? new Date(),
                  endDate: endDate ?? new Date(),
                  key: "selection",
                },
              ]}
              onChange={onChange}
              weekStartsOn={1}
              locale={enUS}
            />
            <div className="w-full px-4 py-2 !flex items-center justify-center">
              <AppButton
                type="primary"
                onClick={() => onSelect()}
                className={twMerge(
                  "!w-[354px] !h-[36px] !flex items-center justify-center"
                )}
              >
                Select
              </AppButton>
            </div>
          </div>
        </div>
      ) : (
        <div></div>
      )}
    </>
  );
};

export default DateRange;
