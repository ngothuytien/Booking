"use client";

import dayjs, { Dayjs } from "dayjs";
import { cloneDeep } from "lodash-es";
import { useSearchParams } from "next/navigation";
import {
  Dispatch,
  ReactNode,
  SetStateAction,
  useEffect,
  useMemo,
  useState,
} from "react";
import useFetchEvents from "src/app/[locale]/appointment/hooks/useFetchEvents";
import EventRepository from "src/app/[locale]/appointment/repositories/EventRepository";
import { transformServerEventToEventItem } from "src/app/[locale]/appointment/transformers/betweenEventItemAndServerEvent";
import { getLocationAvailableTimes } from "src/app/[locale]/appointment/utilities/locationOpenDateTime";
import { getStartEndFromServices } from "src/app/[locale]/appointment/utilities/time";
import useFetchStaffs from "src/app/[locale]/staffs/hooks/useFetchStaffs";
import AppMainLoading from "src/components/AppMainLoading";
import { DatePickerOptions } from "src/constants/scheduler";
import SchedulerContext from "src/contexts/SchedulerContext";
import useLocation from "src/hooks/useLocation";
import {
  AppointmentStatus,
  EventType,
  IEvent,
  IStaff,
  PickerType,
  ServerEvent,
} from "src/models/Scheduler";
import { findFirstIndexAndCount } from "src/utilities/array";
import { convertToDurationAsHour } from "src/utilities/dateTime";
import {
  calcEventPositions,
  getLocationOpenTimeAsHours,
  getStaffLeaveTimeByDate,
  getStaffWorkingHourByDate,
} from "src/utilities/scheduler";
import { v4 } from "uuid";

interface SchedulerProviderProps {
  children?: ReactNode;
}

const SchedulerProvider = ({ children }: SchedulerProviderProps) => {
  const { currentLocation } = useLocation();

  // Handle picker type
  const [type, setType] = useState<PickerType>(DatePickerOptions[0].value);

  const changePickerType = (type: PickerType, date?: Dayjs, staff?: IStaff) => {
    setType(type);
    date && setSelectedDate(date);
    staff && setSelectedStaff(staff);
    closeDrawer();
  };

  // Handle selected staff
  const {
    staffs,
    queryState: { isLoading: staffsLoading },
  } = useFetchStaffs();
  const [selectedStaff, setSelectedStaff] = useState<IStaff | undefined>();

  const changeSelectedStaff = (
    staff: IStaff | undefined,
    shouldCloseDrawer = false
  ) => {
    setSelectedStaff(staff);
    shouldCloseDrawer && closeDrawer();
  };

  // Handle date time
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());

  const [startHour, endHour] = useMemo(() => {
    let date = selectedDate;
    if (type === PickerType.WEEK) {
      date = selectedDate.startOf("week");
    } else if (type === PickerType.MONTH) {
      date = selectedDate.startOf("month").startOf("week");
    }

    let open: number | undefined, close: number | undefined;

    staffs.forEach((staff) => {
      const workingHour = getStaffWorkingHourByDate(
        staff.workingHours || [],
        date
      );
      if (workingHour) {
        const { start, end, breaks } = workingHour;
        let startWorkingInHours = convertToDurationAsHour(start, "HH:mm");
        let endWorkingInHours = convertToDurationAsHour(end, "HH:mm");

        const leaveTime = getStaffLeaveTimeByDate(
          staff.leaveBookings || [],
          date
        );
        if (leaveTime && leaveTime.startTime && leaveTime.endTime) {
          const startLeaveInHours = convertToDurationAsHour(
            leaveTime.startTime,
            "HH:mm"
          );
          const endLeaveInHours = convertToDurationAsHour(
            leaveTime.endTime,
            "HH:mm"
          );
          if (
            startLeaveInHours < startWorkingInHours &&
            endLeaveInHours > startWorkingInHours
          ) {
            startWorkingInHours = endLeaveInHours;
          }
          if (
            endLeaveInHours > endWorkingInHours &&
            startLeaveInHours < endWorkingInHours
          ) {
            endWorkingInHours = startLeaveInHours;
          }
        }

        if (!open || startWorkingInHours < open) {
          open = startWorkingInHours;
        }
        if (!close || endWorkingInHours > close) {
          close = endWorkingInHours;
        }
      }
    });

    if (open === undefined || close === undefined) {
      [open, close] = getLocationOpenTimeAsHours(currentLocation, date);
    }

    return [open, close];
  }, [currentLocation, selectedDate, type, staffs]);

  const changeSelectedDate = (date: Dayjs, shouldCloseDrawer = false) => {
    setSelectedDate(date);
    shouldCloseDrawer && closeDrawer();
  };

  // Handle selected appointment
  const {
    data: { events: eventsResponse, appointments: appointmentsResponse },
    isLoading: eventsLoading,
    isFetching: eventFetching,
  } = useFetchEvents({
    selectedDate,
    viewType: type,
  });

  const [events, setEvents] = useState<IEvent[]>(eventsResponse);
  const [appointments, setAppointments] =
    useState<ServerEvent[]>(appointmentsResponse);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!eventsLoading && !eventFetching) {
      setEvents(eventsResponse);
      setAppointments(appointmentsResponse);
    }
  }, [eventsLoading, eventFetching]);

  // Handle draft appointments
  const [editingAppointmentId, setEditingAppointmentId] = useState<
    string | undefined
  >();
  const [draftAppointment, setDraftAppointment] =
    useState<Partial<ServerEvent>>();

  const updateDraftAppointment: Dispatch<
    SetStateAction<Partial<ServerEvent> | undefined>
  > = (appointment) => {
    setDraftAppointment((currentDraftAppointment) => {
      const newAppointment =
        typeof appointment === "function"
          ? appointment(currentDraftAppointment)
          : appointment;

      const startField = "start_time";
      const endField = "end_time";
      const findNewStartEnd = getStartEndFromServices(
        newAppointment?.products,
        startField,
        endField
      );

      return {
        ...currentDraftAppointment,
        ...newAppointment,
        ...findNewStartEnd,
      };
    });
  };

  useEffect(() => {
    if (
      type === PickerType.DATE ||
      (type === PickerType.WEEK && selectedStaff !== undefined)
    ) {
      document?.getElementById(String(draftAppointment?.id))?.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "center",
      });
    }
  }, [type, staffs]);

  // Handle view appointment
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [typeDrawer, setTypeDrawer] = useState<EventType>("APPOINTMENT");

  const viewAppointment = (id: string) => {
    const appointment = appointments.find(
      (appointment) => appointment.id === id
    );
    if (appointment) {
      setIsDrawerOpen(true);
      setEditingAppointmentId(id);
      setDraftAppointment(appointment ? cloneDeep(appointment) : undefined);
      const newDate = dayjs(appointment.start_time);
      if (!newDate.isSame(selectedDate)) {
        setSelectedDate(newDate);
      }
      setIsEditing(appointment?.type === "RESERVATION");
      setTypeDrawer(appointment?.type ?? "APPOINTMENT");
    }
  };

  const cancelEditAppointment = () => {
    draftAppointment?.id && viewAppointment(draftAppointment?.id);
  };

  useEffect(() => {
    if (isDrawerOpen) {
      if (!document.body.classList.contains("drawer-open")) {
        setTimeout(() => {
          document.body.classList.add("drawer-open");
        }, 500);
      }
    } else {
      document.body.classList.remove("drawer-open");
    }
  }, [isDrawerOpen]);

  useEffect(() => {
    if (isEditing) {
      setType(PickerType.DATE);
    }
  }, [isEditing]);

  // Handle create draft appointment
  const createDraftAppointment = (
    type: EventType,
    defaultValue?: Partial<ServerEvent>
  ) => {
    setType(PickerType.DATE);
    setEditingAppointmentId(undefined);
    setIsEditing(true);
    setDraftAppointment(
      defaultValue
        ? {
            type,
            products:
              type === "RESERVATION"
                ? [
                    {
                      ref: v4(),
                    },
                  ]
                : undefined,
            ...defaultValue,
          }
        : undefined
    );
    setTypeDrawer(type);
    setIsDrawerOpen(true);
  };

  // Handle close drawer
  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setIsEditing(false);
    setEditingAppointmentId(undefined);
    setDraftAppointment(undefined);
  };

  // Merge events
  const mergedEvents = useMemo(() => {
    let newEvents = events;
    if (draftAppointment?.id) {
      newEvents = events.filter(({ id }) => id !== draftAppointment.id);
    }

    if (draftAppointment?.products?.length) {
      const draftEvents = draftAppointment.products.map((product) => {
        const event = transformServerEventToEventItem({
          ...product,
          ...(draftAppointment.type === "RESERVATION"
            ? {
                start_time: draftAppointment.start_time,
                end_time: draftAppointment.end_time,
              }
            : {}),
          status: draftAppointment.status ?? AppointmentStatus.DRAFT,
        });
        event.type = draftAppointment.type ?? "APPOINTMENT";
        event.id = draftAppointment.id;
        event.customerName = draftAppointment.customer?.full_name;
        event.isPublic = draftAppointment.source === "SHOP_WEBSITE";
        return event;
      });

      const [sameAppointmentFirstIndex, sameAppointmentCount] =
        findFirstIndexAndCount(
          newEvents,
          ({ id }) => id === draftAppointment.id
        );

      if (sameAppointmentFirstIndex > -1 && sameAppointmentCount) {
        const finalEvents = newEvents.slice(0);

        finalEvents.splice(
          sameAppointmentFirstIndex,
          sameAppointmentCount,
          ...draftEvents
        );

        newEvents = finalEvents;
      } else {
        newEvents = newEvents.concat(draftEvents);
      }
    }

    const calculatedEvents = calcEventPositions(newEvents);

    return calculatedEvents;
  }, [draftAppointment, events]);

  // Handle view appointment from search params
  const searchParams = useSearchParams();
  const searchParamsViewAppointmentId = useMemo(() => {
    return searchParams.get("viewAppointmentId") || undefined;
  }, [searchParams]);

  useEffect(() => {
    if (!searchParamsViewAppointmentId) {
      return;
    }

    EventRepository.getOne(searchParamsViewAppointmentId)
      .then((res) => res.json())
      .then((appointment) => {
        setEditingAppointmentId(appointment.id);
        setDraftAppointment(appointment);
        appointment?.start_time &&
          setSelectedDate(dayjs(appointment.start_time));
        setIsEditing(appointment?.type === "RESERVATION");
        setTypeDrawer(appointment?.type ?? "APPOINTMENT");
        setIsDrawerOpen(true);
      });
  }, [searchParamsViewAppointmentId]);

  // Handle redo appointment from search params
  const searchParamsRedoAppointmentId = useMemo(() => {
    return searchParams.get("redoAppointmentId") || undefined;
  }, [searchParams]);

  useEffect(() => {
    if (!searchParamsRedoAppointmentId || !currentLocation) {
      return;
    }

    EventRepository.getOne(searchParamsRedoAppointmentId)
      .then((res) => res.json())
      .then((appointment) => {
        const chooseServiceManually =
          searchParams.get("chooseServicesManually") === "true";
        const times = getLocationAvailableTimes(currentLocation);
        const startTime = times.startTime;
        let endTime = times.endTime;

        const products = chooseServiceManually
          ? []
          : appointment.products?.map((item, index) => {
              const newStartTime = index === 0 ? startTime : endTime; // Use previous end time as new start time
              endTime =
                newStartTime + ((item.end_time ?? 0) - (item.start_time ?? 0)); // Calculate new end time

              return {
                ...item,
                start_time: newStartTime,
                end_time: endTime,
              };
            });

        createDraftAppointment(appointment.type, {
          products,
          start_time: startTime,
          end_time: endTime,
          staff: appointment.staff,
          customer: appointment.customer,
        });
      });
  }, [searchParamsRedoAppointmentId, currentLocation]);

  return (
    <AppMainLoading
      state={
        (staffsLoading || eventsLoading) &&
        (staffs.length === 0 || events.length === 0)
      }
      className="[&>.ant-spin-blur]:after:!opacity-100"
    >
      <SchedulerContext.Provider
        value={{
          isLoading: staffsLoading || eventsLoading,
          type,
          setType,
          selectedDate,
          staffs,
          startHour,
          endHour,
          appointments,
          editingAppointmentId,
          draftAppointment,
          updateDraftAppointment,
          viewAppointment,
          createDraftAppointment,
          closeDrawer,
          isDrawerOpen,
          typeDrawer,
          changePickerType,
          changeSelectedDate,
          events: mergedEvents,
          setEvents,
          selectedStaff,
          changeSelectedStaff,
          isEditing,
          setIsEditing,
          cancelEditAppointment,
        }}
      >
        {children}
      </SchedulerContext.Provider>
    </AppMainLoading>
  );
};

export default SchedulerProvider;
