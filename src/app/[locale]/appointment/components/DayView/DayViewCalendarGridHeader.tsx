import classNames from "classnames";
import { Dayjs } from "dayjs";
import { useTranslations } from "next-intl";
import { memo } from "react";
import { DayViewCol } from "src/app/[locale]/appointment/components/models";
import {
  StaffItem,
  StaffWorkingHour,
} from "src/app/[locale]/staffs/models/Staff";
import User from "src/components/icons/User";
import Users from "src/components/icons/Users";
import { IStaff } from "src/models/Scheduler";
import { getStaffWorkingHourByDate } from "src/utilities/scheduler";

const getWorkingHourDisplayText = (
  workingHours: StaffWorkingHour[],
  date: Dayjs
) => {
  const workingHour = getStaffWorkingHourByDate(workingHours, date);
  if (!workingHour) {
    return "";
  }

  return `${workingHour.start} - ${workingHour.end}`;
};

interface DayViewCalendarGridHeaderProps {
  selectedStaff?: IStaff;
  changeSelectedStaff: (
    staff: IStaff | undefined,
    shouldCloseDrawer?: boolean | undefined
  ) => void;
  selectedDate: Dayjs;
  col: DayViewCol;
  staffs?: StaffItem[];
  startHour?: number;
  endHour?: number;
}

const DayViewCalendarGridHeader = ({
  selectedStaff,
  changeSelectedStaff,
  selectedDate,
  col,
  staffs,
  startHour,
  endHour,
}: DayViewCalendarGridHeaderProps) => {
  const t = useTranslations();

  return selectedStaff ? (
    <div className="flex">
      <div
        className="flex-0 flex items-center pr-6 cursor-pointer"
        onClick={() => changeSelectedStaff(undefined, true)}
      >
        <span className="inline-block h-9 w-9 text-center p-2 border border-neutral-500 rounded-lg leading-none">
          <Users className="text-neutral-100" />
        </span>
        <span className="p-2">{t("scheduler.all-staff")}</span>
      </div>
      <div className="flex-1 flex items-center">
        <span className="inline-block h-9 w-9 text-center p-2 bg-neutral-400 rounded-full leading-none">
          <User className="text-neutral-300" />
        </span>
        <div className="p-2">
          <div>{col.title}</div>
          {col.data?.workingHours && selectedDate && (
            <div className="text-neutral-300 text-xs">
              {getWorkingHourDisplayText(col.data?.workingHours, selectedDate)}
            </div>
          )}
        </div>
      </div>
    </div>
  ) : (
    <div
      className={classNames(
        "flex items-center",
        staffs && staffs.length > 1 && (startHour || startHour === 0) && endHour
          ? "cursor-pointer"
          : "pointer-events-none"
      )}
      onClick={() => changeSelectedStaff(col.data, true)}
    >
      {col.key !== "placeholder" && (
        <span className="inline-block h-9 w-9 text-center p-2 bg-neutral-400 rounded-full">
          <User className="text-neutral-300" />
        </span>
      )}
      <div className="p-2">
        <div>{col.title}</div>
        {col.data?.workingHours && selectedDate && (
          <div className="text-neutral-300 text-xs">
            {getWorkingHourDisplayText(col.data?.workingHours, selectedDate)}
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(DayViewCalendarGridHeader);
