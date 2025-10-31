import dayjs, { Dayjs } from "dayjs";
import { max, minBy } from "lodash-es";
import {
  StaffLeaveBooking,
  StaffWorkingHour,
} from "src/app/[locale]/staffs/models/Staff";
import { Location } from "src/models/Location";
import { IEvent } from "src/models/Scheduler";
import { convertToDurationAsHour } from "src/utilities/dateTime";

export function getLocationOpenTimeAsHours(
  location?: Location,
  date?: Dayjs
): [number, number] | [] {
  if (!location || !date) return [];
  let times;
  const { overwriteOpenTimes, openTimes } = location;
  let dateString = date.clone().format("YYYY-MM-DD");
  if (overwriteOpenTimes && overwriteOpenTimes[dateString]) {
    times = overwriteOpenTimes[dateString]?.split("-");
  } else if (openTimes) {
    dateString = date.clone().format("ddd").toUpperCase();
    times = openTimes[dateString]?.split("-");
  }

  return times && times.length >= 2
    ? [
        convertToDurationAsHour(times[0], "HH:mm"),
        convertToDurationAsHour(times[1], "HH:mm"),
      ]
    : [];
}

export function getStaffLeaveTimeByDate(
  leaveBookings: StaffLeaveBooking[],
  date: Dayjs
): StaffLeaveBooking | undefined {
  return leaveBookings.find((item) =>
    dayjs(date).isSame(dayjs(item.dayjsFromDate), "d")
  );
}

export function getStaffWorkingHourByDate(
  staffWorkingHours: StaffWorkingHour[],
  date: Dayjs
): StaffWorkingHour | undefined {
  const workingHour = staffWorkingHours.find((item) =>
    dayjs(date)
      .day(item.day - 1 < 7 ? item.day - 1 : 0)
      .isSame(dayjs(date), "d")
  );

  return workingHour && workingHour.enabled ? workingHour : undefined;
}

const is2EventsOverlapped = (event1: IEvent, event2: IEvent) => {
  if (
    event1.startTime &&
    event1.endTime &&
    event2.startTime &&
    event2.endTime
  ) {
    return (
      event1.staff?.id === event2.staff?.id &&
      ((event1.startTime >= event2.startTime &&
        event1.startTime < event2.endTime) ||
        (event2.startTime >= event1.startTime &&
          event2.startTime < event1.endTime))
    );
  }
  return false;
};

const getLowestMissingPosition = (positions: number[]) => {
  const maxNumber = max(positions);
  if (maxNumber) {
    for (let i = 1; i <= maxNumber + 1; i++) {
      if (!positions.includes(i)) return i;
    }
  }
  return 1;
};

export const calcEventPositions = (originEvents: IEvent[]) => {
  const events = originEvents
    ?.map((event) => ({
      ...event,
      position: 1,
      overlapNum: 1,
      widthMultiNum: 1,
    }))
    .sort(
      (a, b) =>
        (a.startTime || 0) - (b.startTime || 0) ||
        (a.id && b.id ? a.id.localeCompare(b.id) : 0)
    );
  if (events && events.length > 1) {
    // Calculate the event position and number of overlap events in cell
    for (let index = 1; index < events.length; index++) {
      const event = events[index];
      const prevOverlapEvents = events.filter(
        (e, i) => i < index && is2EventsOverlapped(e, event)
      );
      prevOverlapEvents.forEach((e) => {
        e.overlapNum = Math.max(e.overlapNum, prevOverlapEvents.length + 1);
      });
      event.position = getLowestMissingPosition(
        prevOverlapEvents.map((e) => e.position)
      );
      const overlapNum = Math.max(
        prevOverlapEvents.length + 1,
        event.overlapNum,
        prevOverlapEvents[0]?.overlapNum || 0
      );
      event.overlapNum = overlapNum;
      event.widthMultiNum = overlapNum;
    }
    // Calculate the multiplier factor number for event width
    events.reverse().forEach((event, index) => {
      const overlapEvents = events.filter((e) => is2EventsOverlapped(e, event));
      if (overlapEvents?.length > 0) {
        const nextOverlapEvents = overlapEvents.filter(
          (e) => e.position > event.position
        );
        const nextOverlapEvent = minBy(
          nextOverlapEvents,
          (item) => item.position
        );
        const maxOverlapNum = Math.max(
          event.overlapNum,
          ...overlapEvents.map((e) => e.overlapNum)
        );
        let widthMultiNum = nextOverlapEvent
          ? nextOverlapEvent.position - event.position
          : maxOverlapNum - (event.position - 1);
        event.overlapNum = maxOverlapNum;
        event.widthMultiNum = widthMultiNum;
      }
    });
  }

  return events.reverse();
};
