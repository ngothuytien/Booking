import { BaseResponse } from "src/models/BaseRequest";
import { JsonPatchOperators } from "src/models/JsonPatch";

export interface ICustomerContact {
  email?: string | undefined;
  phone_number?: string | undefined;
}

export interface ICustomer {
  id: string | undefined;
  full_name?: string | undefined;
  contact?: ICustomerContact | undefined;
}

export interface IProduct {
  id: string | undefined;
  name?: string | undefined;
  price_type?: string | null;
  price_unit?: string | null;
  price?: number | undefined;
  staff_id?: string | undefined;
  staff_name?: string | undefined;
  request_by_client?: boolean | false;
  start_time?: number | undefined;
  end_time?: number | undefined;
  ref?: string | undefined;
  duration_in_minutes?: number | undefined;
  duration?: number | undefined;
  color?: string | undefined;
}

export interface IPayment {
  method: string | undefined;
  money: number | undefined;
}

export interface transactionItem {
  method: string;
  money: number;
  group: string;
}
export interface transactionSummaryItem {
  key?: string;
  date?: number;
  group: string;
  data: Array<transactionItem>;
  total: number;
}

export interface CheckoutItem {
  id?: string;
  party_id: string;
  location_id: string;
  location?: {
    name?: string | undefined;
    address?: string | undefined;
  };
  start_time?: number | undefined;
  end_time?: number | undefined;
  time_submit?: number | undefined;
  booking_id?: string | undefined;
  reservation_id?: string | undefined;
  customer: ICustomer | null;
  products: Array<IProduct> | null;
  total_products?: number;
  tips?: number;
  tipType?: tipType;
  discount?: number;
  payment_method?: string;
  payment_method_type?: string | undefined;
  payments?: Array<IPayment> | null;
  total?: number;
  amounts?: Array<{
    money?: number | undefined;
    type?: string | undefined;
    description?: string | undefined;
  }>;
  paid?: number;
  ref?: string | null;
}

export const CHECKOUT_STATE = {
  SELECT_CUSTOMER_SERVICE_STATE: "SELECT_CUSTOMER_SERVICE",
  PAYMENT_TIP_STATE: "PAYMENT_TIP",
  COMPLETE_STATE: "COMPLETE",
  LOADING: "LOADING",
};

export const MENU_CHECKOUT = {
  TO_BE_CHARGE_MENU: "TO_BE_CHARGE",
  NEW_CHECKOUT_MENU: "NEW_CHECKOUT",
  UPDATE_RESERVATION: "UPDATE_RESERVATION",
};

export enum tipType {
  TIP_0 = "TIP_0",
  TIP_5 = "TIP_5",
  TIP_10 = "TIP_10",
  CUSTOM = "CUSTOM",
}

export interface GetCheckoutsRequest {
  partyId?: string;
  locationId?: string;
}
export type GetCheckoutsResponse = BaseResponse<CheckoutItem[]>;
export type GetTransactionResponse = BaseResponse<CheckoutItem[]>;

export type GetCheckoutResponse = BaseResponse<CheckoutItem>;

export type CreateCheckoutRequest = Omit<CheckoutItem, "booking_id"> & {};
export type CreateCheckoutResponse = BaseResponse<CheckoutItem>;

// export type UpdateCheckoutRequest = Omit<CheckoutItem, "booking_id"> & {};
export interface UpdateCheckoutRequest {
  operations: JsonPatchOperators;
}
export type UpdateCheckoutResponse = BaseResponse<CheckoutItem>;
