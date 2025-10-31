import { DefaultOptionType } from "antd/es/select";
import dayjs from "dayjs";
import { AppFormItem } from "src/components/base/AppForm";
import AppSelect from "src/components/base/AppSelect";

export const ReservationTimePicker = ({
  PAGE_TYPE,
  canEdit,
  startTimeDisabled,
  endTimeDisabled,
}: {
  PAGE_TYPE?: string;
  canEdit?: boolean;
  startTimeDisabled?: boolean;
  endTimeDisabled?: boolean;
}) => {
  const hourOptions = (() => {
    let time = dayjs().startOf("day");
    const endTime = dayjs().set("hours", 23).set("minute", 45);
    const times: DefaultOptionType[] = [];

    while (time.isBefore(endTime)) {
      times.push({
        value: time.format("HH:mm"),
        label: time.format("HH:mm"),
      });
      time = time.add(15, "minute");
    }

    return times;
  })();

  const filterHours = (start?: string, end?: string) => {
    return hourOptions.map((hour) => {
      const hourParts = (hour.value as string).split(":");
      const dayjsHour = dayjs()
        .set("hour", Number(hourParts[0]))
        .set("minute", Number(hourParts[1]));

      let startBool = true;
      let endBool = true;

      if (start) {
        const startParts = (start as string).split(":");
        const startDayjs = dayjs()
          .set("hour", Number(startParts[0]))
          .set("minute", Number(startParts[1]));

        startBool = startDayjs.isBefore(dayjsHour);
      }

      if (end) {
        const endParts = (end as string).split(":");
        const endDayjs = dayjs()
          .set("hour", Number(endParts[0]))
          .set("minute", Number(endParts[1]));

        endBool = dayjsHour.isBefore(endDayjs);
      }

      return {
        ...hour,
        disabled: !(startBool && endBool),
      };
    });
  };

  return (
    <>
      <AppFormItem noStyle shouldUpdate>
        {({ getFieldValue, setFieldValue }) => {
          return (
            <AppFormItem label="Start" name="startTime" className="!w-full">
              <AppSelect
                options={hourOptions}
                className="flex-grow"
                showSearch
                disabled={
                  (PAGE_TYPE === "VIEW" && !canEdit) || startTimeDisabled
                }
              />
            </AppFormItem>
          );
        }}
      </AppFormItem>

      <AppFormItem noStyle shouldUpdate>
        {({ getFieldValue, setFieldValue }) => {
          const startHour = getFieldValue("startTime");
          return (
            <AppFormItem label="End" name="endTime" className="!w-full">
              <AppSelect
                options={startHour ? filterHours(startHour) : hourOptions}
                className="flex-grow"
                showSearch
                disabled={(PAGE_TYPE === "VIEW" && !canEdit) || endTimeDisabled}
              />
            </AppFormItem>
          );
        }}
      </AppFormItem>
    </>
  );
};
