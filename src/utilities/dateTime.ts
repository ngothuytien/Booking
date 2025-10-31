import { DefaultOptionType } from "antd/es/select";
import dayjs, { Dayjs } from "dayjs";
import Duration from "dayjs/plugin/duration";
import updateLocale from "dayjs/plugin/updateLocale";
import weekday from "dayjs/plugin/weekday";

dayjs.extend(Duration);
dayjs.extend(weekday);
dayjs.extend(updateLocale);
dayjs.updateLocale("en", {
  weekStart: 1,
});

export function createDuration(time: number, unit: Duration.DurationUnitType) {
  return dayjs.duration(time, unit);
}

export function formatDuration(minutes: number, showZeroMinute = true) {
  const duration = dayjs.duration(minutes, "minute");
  const hourFormat = "H[h]";
  const minuteFormat = "m[m]";
  let format: string[] = [];

  if (duration.hours() > 0) {
    format.push(hourFormat);
  }

  if (duration.minutes() > 0 || showZeroMinute) {
    format.push(minuteFormat);
  }

  if (format.length === 0) {
    format.push(hourFormat);
  }

  return duration.format(format.join(" "));
}

export function getHoursAndMinutes(minutes: number) {
  const duration = dayjs.duration(minutes, "minute");

  return {
    hours: duration.hours(),
    minutes: duration.minutes(),
  };
}

export function calculateHeightBaseOnMinute(
  minutes: number,
  minuteStep: number,
  heightStep: number
) {
  return Math.floor(minutes / minuteStep) * heightStep;
}

export function calculateMinuteBaseOnHeight(
  height: number,
  heightStep: number,
  minuteStep: number
) {
  return Math.floor(height / heightStep) * minuteStep;
}

export function getDayOfWeek(value: Dayjs, index: number) {
  return value.weekday(index);
}

export function convertToDurationAsHour(
  time: string | number,
  format?: string
) {
  const dayTime = dayjs(time, format);
  return dayTime.diff(dayTime.startOf("day"), "hour", true);
}

export function newTimeStampFloatHour(
  date: Dayjs = dayjs(),
  floatHour: number = 0
) {
  const duration = createDuration(floatHour, "h");
  return dayjs(date).startOf("d").add(duration).valueOf();
}

export function filterHours(
  hourOptions: DefaultOptionType[],
  start?: string,
  end?: string
) {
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
}

export function hourOptions(distance: number = 15) {
  let time = dayjs().startOf("day");
  const endTime = dayjs()
    .set("hours", 23)
    .set("minute", 60 - distance);
  const times: DefaultOptionType[] = [];

  while (time.isBefore(endTime)) {
    times.push({
      value: time.format("HH:mm"),
      label: time.format("HH:mm"),
    });
    time = time.add(distance, "minute");
  }

  return times;
}

export function getEndHourFromStartHour(
  value: string,
  endHour: string,
  distance: number = 15
) {
  const endHourDayjs = endHour
    ? dayjs()
        .set("hour", Number(endHour.split(":")[0]))
        .set("minute", Number(endHour.split(":")[1]))
    : undefined;

  const startHourDayjs = dayjs()
    .set("hour", Number(value.split(":")[0]))
    .set("minute", Number(value.split(":")[1]));

  if (!endHourDayjs || endHourDayjs <= startHourDayjs) {
    return getNearestHour(value, distance);
  }
}

const getNearestHour = (hour: string, distance: number) => {
  const hourParts = (hour as string).split(":");
  const hourDayjs = dayjs()
    .set("hour", Number(hourParts[0]))
    .set("minute", Number(hourParts[1]));

  const newHour = hourDayjs.add(distance, "m");

  return newHour.format("HH:mm");
};
