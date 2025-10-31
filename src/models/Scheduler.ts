import { Dayjs } from "dayjs";
import { ReactNode } from "react";
import { ServiceItem } from "src/app/[locale]/services/models/Service";
import { Staff } from "src/app/[locale]/staffs/models/Staff";

export enum PickerType {
  DATE = "date",
  WEEK = "week",
  MONTH = "month",
}

export enum AppointmentStatus {
  DRAFT = "DRAFT",
  BOOKED = "BOOKED",
  NO_SHOW = "NO_SHOW",
  CANCELLED = "CANCELLED",
  CHECK_IN = "CHECK_IN",
  PAID = "PAID",
  PENDING = "PENDING",
}

export type TableRenderCell<RowCellData, ColData> = (
  rowData: IRow<RowCellData>,
  colData: ICol<ColData>
) => React.ReactNode | JSX.Element;

export interface ITableBase<RowCellData, ColData> {
  cellWidth?: number;
  cellHeight?: number;
  showNowLine?: boolean;
  renderCell?: TableRenderCell<RowCellData, ColData>;
  renderHeader?: (colData: ICol<ColData>) => React.ReactNode | JSX.Element;
}

export interface IColRowBase {
  key: any;
  title?: ReactNode;
  className?: string;
}

export interface ICol<DataType> extends IColRowBase {
  key: string;
  disabled?: boolean;
  data?: DataType;
  isRowTitle?: boolean;
}

export interface IRow<CellData> extends IColRowBase {
  children?: IRow<CellData>[];
  data?: IRowData<CellData>;
  /**
   * @default true
   */
  showTitle?: boolean;
}

export interface IRowData<CellData> {
  [key: string]: ICell<CellData>; // column key
}

export interface ICell<CellData> {
  disabled?: boolean;
  data?: CellData;
}

export interface IEvent {
  type: EventType;
  id?: string;
  startTime?: number;
  endTime?: number;
  service?: string;
  serviceId?: string;
  ref: string;
  staff?: {
    id: string;
    name: string;
  };
  customerName?: string;
  isPublic?: boolean;
  wishlist?: boolean;
  width?: number;
  color?: string;
  reason?: string;
  position: number;
  overlapNum: number;
  widthMultiNum: number;
  status: AppointmentStatus;
}

export interface EventItem extends IEvent {}

export interface IStaff {
  id: string;
  name: string;
}

export interface ICustomer {
  id: string;
  full_name?: string;
  contact?: {
    email?: string;
    phone_number?: string;
  };
}

export type EventType = "RESERVATION" | "APPOINTMENT";

export interface ServerEvent {
  party_id: string;
  location_id: string;
  customer: ICustomer | null;
  staff: IStaff;
  start_time: number;
  end_time: number; // 1700559000000;
  tzinfo: string; // "Europe/London";
  metadata: {
    [key: string]: string;
  } | null;
  id: string;
  code: string;
  notes: string;
  ref: string | null;
  status: AppointmentStatus;
  created_date: number; // 1700424435000;
  updated_date: number;
  product_id?: string;
  source: "BACK_OFFICE" | "SHOP_WEBSITE" | "NEXTCLOUD";
  type: EventType;
  products: Array<{
    id?: string;
    name?: string;
    is_popular?: boolean;
    duration_in_minutes?: number;
    price_type?: string;
    price_unit?: string;
    price?: number;
    color?: string;
    desc?: string;
    category_id?: string;
    category_name?: string;
    staff_id?: string;
    staff_name?: string;
    request_by_client?: boolean;
    start_time?: number;
    end_time?: number;
    ref: string;
  }>;
  payment_data: {
    deposit: number;
    tip: number;
  };
  reason?: string;
}

export interface GetEventsRequest {
  party_id?: string;
  location_id?: string;
  start_time?: number;
  end_time?: number;
  include_all_fields?: boolean;
  exclude_expired_reservations?: boolean;
  customer_id?: string;
  status?: string;
  "reservation ids"?: string[];
}

export interface PostEventsRequest {
  party_id: string;
  location_id: string;
  customer?: {
    email?: string;
    id?: string;
    name?: string;
    party_id?: string;
    phone?: string;
    status?: string;
  };
  date?: string;
  startTime?: string;
  endTime?: string;
  services: Array<{
    endTime?: string;
    startTime?: string;
    fullStaff?: Staff;
    requestedByClient?: boolean;
    service?: ServiceItem;
    ref: string;
  }>;
  status?: AppointmentStatus;
  id?: string;
  type?: EventType;
  code?: string;
  notes?: string;
  payment_data: {
    deposit: number;
    tip: number;
  };
}

export interface ServerEventsRequest {
  id?: string;
  code?: string;
  party_id: string;
  location_id: string;
  customer?: ICustomer | null;
  notes?: string;
  products?: Array<{
    id?: string;
    name?: string;
    is_popular?: boolean;
    duration_in_minutes?: number;
    price_type?: string;
    price_unit?: string;
    price?: number;
    color?: string;
    desc?: string;
    category_id?: string;
    category_name?: string;
    staff_id?: string;
    staff_name?: string;
    request_by_client?: boolean;
    start_time?: number;
    end_time?: number;
    ref: string;
  }>;
  start_time?: number;
  end_time?: number;
  tzinfo?: string;
  status?: AppointmentStatus;
  type?: EventType;
  payment_data?: {
    deposit: number;
    tip: number;
  };
  is_new_checkout?: boolean | false;
}

export interface CreateReservationResponse {
  id?: string;
  party_id: string;
  location_id: string;
  customer?: ICustomer;
  staff?: {
    id?: string;
    name?: string;
  };
  start_time?: 0;
  end_time?: 0;
  tzinfo?: string;
  metadata?: Record<string, any>;
}

export interface EditReservationResponse {
  id?: string;
  party_id?: string;
  location_id?: string;
  customer?: ICustomer;
  staff?: {
    id?: string;
    name?: string;
  };
  products?: [
    {
      staff_id?: string;
      product_id?: string;
      staff_name?: string;
      product_name?: string;
      start_time?: number;
      end_time?: number;
      request_by_client?: boolean;
    }
  ];
  start_time?: number;
  end_time?: number;
  tzinfo?: string;
  metadata?: any;
  ref?: string;
  status?: string;
}

export interface PostTimeReservationRequest {
  party_id: string;
  location_id: string;
  date?: Dayjs;
  startTime?: string;
  endTime?: string;
  fullStaff?: Staff;
  staff?: string;
  reason?: string;
  type?: EventType;
  id?: string;
  status: string;
  payment_data?: {
    deposit: number;
    tip: number;
  };
}

export interface ServerPostTimeReservationRequest {
  party_id: string;
  location_id: string;
  start_time?: number;
  end_time?: number;
  reason?: string;
  type?: EventType;
  products?: [
    {
      staff_id?: string;
      staff_name?: string;
      ref: string;
      start_time: number;
      end_time: number;
    }
  ];
  id?: string;
  status: AppointmentStatus;
  payment_data?: {
    deposit: number;
    tip: number;
  };
}

export type GetEventsResponse = ServerEvent[];
export type GetEventResponse = ServerEvent;
