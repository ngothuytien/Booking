import dayjs, { Dayjs } from "dayjs";
import { useTranslations } from "next-intl";
import { PickerType } from "src/models/Scheduler";
import { getDayOfWeek } from "src/utilities/dateTime";

interface DatePickerInputProps {
  value: Dayjs;
  type: PickerType;
}

const DatePickerInput = ({ value, type }: DatePickerInputProps) => {
  const t = useTranslations();

  return (
    <div className="font-bold whitespace-nowrap">
      {type === "date" && (
        <span>
          {dayjs().isSame(value, "d")
            ? t("scheduler.today")
            : value.format("ddd, D MMM YYYY")}
        </span>
      )}
      {type === "week" && (
        <span>
          {getDayOfWeek(value, 0).format("DD MMM")} -{" "}
          {getDayOfWeek(value, 6).format("DD MMM")}
        </span>
      )}
      {type === "month" && <span>{value.format("MMM YYYY")}</span>}
    </div>
  );
};

export default DatePickerInput;
