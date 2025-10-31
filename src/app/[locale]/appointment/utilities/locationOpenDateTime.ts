import dayjs, { Dayjs } from "dayjs";
import { roundToNearestQuarterHour } from "src/app/[locale]/appointment/utilities/time";
import { Location } from "src/models/Location";
import { createDuration } from "src/utilities/dateTime";
import { getLocationOpenTimeAsHours } from "src/utilities/scheduler";

export function getLocationAvailableTimes(
  currentLocation?: Location,
  date?: Dayjs
) {
  // Get the current date and time
  let currentDateTime = getLocationAvailableDate(currentLocation, date);

  const [startHour, endHour] = getLocationOpenTimeAsHours(
    currentLocation,
    currentDateTime
  );

  if (startHour === undefined || endHour === undefined) {
    const startTime = currentDateTime.startOf("day");

    return {
      startTime: startTime.valueOf(),
      endTime: startTime.add(15, "minutes").valueOf(),
    };
  }

  // Round startHour to the nearest quarter
  const roundedStartHour = createDuration(startHour || 0, "h").format("HH:mm");

  const roundedEndHour = createDuration(endHour || 0, "h").format("HH:mm");

  // Parse the open and close times
  const openTimeParsed = dayjs(
    currentDateTime.format("YYYY-MM-DD") + " " + roundedStartHour,

    { format: "YYYY-MM-DD HH.mm" }
  );

  const closeTimeParsed = dayjs(
    currentDateTime.format("YYYY-MM-DD") + " " + roundedEndHour,
    { format: "YYYY-MM-DD HH.mm" }
  );

  let startTime, endTime;

  if (currentDateTime.isBefore(openTimeParsed)) {
    // If currentDateTime < openTime
    startTime = openTimeParsed;
    endTime = startTime.add(15, "minutes");
  } else if (closeTimeParsed.diff(currentDateTime, "minutes") >= 15) {
    // If closeTime - currentDateTime >= 15mins
    startTime = roundToNearestQuarterHour(currentDateTime);
    endTime = startTime.add(15, "minutes");
  } else if (
    currentDateTime.isAfter(openTimeParsed) &&
    closeTimeParsed.diff(currentDateTime, "minutes") <= 15
  ) {
    // If currentDateTime > openTime & closeTime - currentDateTime <= 15mins
    startTime = openTimeParsed;
    endTime = startTime.add(15, "minutes");
  } else if (currentDateTime.isAfter(closeTimeParsed)) {
    // If currentTime > closeTime
    startTime = openTimeParsed;
    endTime = startTime.add(15, "minutes");
  }

  // Return the start and end times in string format
  return {
    startTime: startTime?.valueOf() || startHour,
    endTime: endTime?.valueOf() || endHour,
  };
}

export function getLocationAvailableDate(
  currentLocation?: Location,
  date: Dayjs = dayjs()
) {
  let [startHour, endHour] = getLocationOpenTimeAsHours(currentLocation, date);
  const newDate = getLocationAvailableDateInner(date, endHour);

  if (newDate.diff(date, "day")) {
    [startHour, endHour] = getLocationOpenTimeAsHours(currentLocation, newDate);

    if (startHour === undefined || endHour === undefined) {
      return getLocationAvailableDate(currentLocation, newDate);
    }
  }

  return newDate;
}

function getLocationAvailableDateInner(selectedDate: Dayjs, endHour?: number) {
  // Get the current date and time
  const currentDateTime = dayjs();

  const roundEndHour = createDuration(endHour || 0, "h").format("HH:mm");

  // Get the selected date and closing time
  const selectedCloseTime = dayjs(
    currentDateTime.format("YYYY-MM-DD") + " " + roundEndHour,
    { format: "YYYY-MM-DD HH.mm" }
  );

  // Calculate the time difference between closing time and current time
  const timeDifference = selectedCloseTime.diff(currentDateTime, "minutes");

  if (selectedDate.isAfter(currentDateTime, "day")) {
    if (endHour) {
      // If endHour is defined and selectedDate is after currentDateTime, return selectedDate
      return selectedDate;
    }
    return selectedDate.add(1, "day");
  } else {
    if (timeDifference >= 15) {
      // Logic to determine the default date
      // Closing time - current time is greater than or equal to 15 minutes
      return currentDateTime;
    } else if (timeDifference < 15 && timeDifference >= 0) {
      // Closing time - current time is less than 15 minutes and greater than or equal to 0
      // changeSelectedDate(currentDateTime.add(1, "day"));
      return currentDateTime.add(1, "day");
    } else {
      // Current time is greater than closing time
      // changeSelectedDate(currentDateTime.add(1, "day"));
      return currentDateTime.add(1, "day");
    }
  }
}
