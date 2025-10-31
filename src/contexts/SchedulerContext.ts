import { Dayjs } from "dayjs";
import { Dispatch, SetStateAction, createContext } from "react";
import { StaffItem } from "src/app/[locale]/staffs/models/Staff";
import {
  EventType,
  IEvent,
  IStaff,
  PickerType,
  ServerEvent,
} from "src/models/Scheduler";

interface ISchedulerContext {
  isLoading: boolean;
  type: PickerType;
  setType: Dispatch<SetStateAction<PickerType>>;
  changePickerType: (type: PickerType, date?: Dayjs, staff?: IStaff) => void;

  selectedDate: Dayjs;
  changeSelectedDate: (date: Dayjs, shouldCloseDrawer?: boolean) => void;

  startHour?: number;
  endHour?: number;
  staffs?: StaffItem[];
  selectedStaff?: IStaff;
  changeSelectedStaff: (
    staff: IStaff | undefined,
    shouldCloseDrawer?: boolean
  ) => void;

  appointments: ServerEvent[];

  isEditing: boolean;
  setIsEditing: Dispatch<SetStateAction<boolean>>;
  editingAppointmentId?: string;
  cancelEditAppointment: () => void;

  draftAppointment?: Partial<ServerEvent>;
  updateDraftAppointment: Dispatch<
    SetStateAction<Partial<ServerEvent> | undefined>
  >;
  viewAppointment: (id: string) => void;
  createDraftAppointment: (
    type: EventType,
    defaultValue?: Partial<ServerEvent>
  ) => void;
  closeDrawer: () => void;
  isDrawerOpen: boolean;
  typeDrawer: EventType;

  events: IEvent[];
  setEvents: Dispatch<SetStateAction<IEvent[]>>;
}

const SchedulerContext = createContext<ISchedulerContext | undefined>(
  undefined
);

export default SchedulerContext;
