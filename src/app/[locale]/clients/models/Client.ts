import { Dayjs } from "dayjs";
import { BaseResponse } from "src/models/BaseRequest";
import { JsonPatchOperators } from "src/models/JsonPatch";
import { AppointmentStatus } from "src/models/Scheduler";

export interface ClientImage {
  id: string;
  url: string;
}

export interface ClientReservationItem {
  item_id: string;
  product_id: string;
  product_name: string;
  is_popular: boolean;
  duration_in_minutes: number;
  price_type: string;
  price_unit: string;
  price: number;
  color: string;
  desc: string;
  staff_id: string;
  staff_name: string;
  request_by_client: boolean;
  start_time: number;
  end_time: number;
}

export interface ClientReservation {
  id: string;
  code: string;
  items: ClientReservationItem[];
  status: AppointmentStatus;
  start_time: number;
  end_time: number;
  tzinfo: string;
  ref: string;
  source: string;
  type: string;
  reason: string;
}

export interface ClientTransaction {
  id: string;
  booking_id: string;
  reservation_id: string;
  paid: number;
  tips: number;
  total: number;
  total_product: number;
  payment_date: string;
  payment_time: string;
  payment_method: "CASH" | "CARD" | "BANK_TRANSFER" | "SPLIT_PAYMENT";
  staffs?: string[];
}

export interface LocalClient {
  id: string;
  fullName: string;
  phoneNumber: string;
  email?: string;
  birthday?: Dayjs;
  partyId: string;
  address: string;
  note: string;
  status: string;
}

export interface LocalClientWithDetails extends LocalClient {
  reservations?: ClientReservation[];
  transactions?: ClientTransaction[];
  images?: ClientImage[];
}

export interface ServerClient {
  id: string;
  name: string;
  phone: string;
  email?: string;
  dob?: string;
  party_id: string;
  address: string;
  note: string;
  status: string;
}

export interface ServerClientWithDetails extends ServerClient {
  reservations?: ClientReservation[];
  transactions?: ClientTransaction[];
  images?: ClientImage[];
}

export type GetClientsRequest = {
  partyId: string;
  phoneNumber?: string;
};
export type GetClientsResponse = BaseResponse<ServerClient[]>;

export type GetClientResponse = BaseResponse<ServerClientWithDetails>;

export interface UpdateClientRequest {
  operations: JsonPatchOperators;
}
export type UpdateClientResponse = BaseResponse<LocalClient>;

export type CreateClientRequest = Omit<ServerClient, "id">;
export type CreateClientResponse = BaseResponse<LocalClient>;

export type ReviewDisplay = {
  [staff_id: string]: {
    staffName: string;
    products: string[];
  };
};

export interface ClientReview {
  party_id: string;
  location_id: string;
  reservation_id: string;
  customer_id: string;
  score: number;
  comments: string;
  id: string;
  created_date: number;
}

export type GetClientReviewResponse = ClientReview;
