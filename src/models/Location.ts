import { CountryCode } from "libphonenumber-js";

export interface Location {
  id: string;
  name: string;
  address: string;
  isDefault: boolean;
  contact: { email: string; phoneNumber: string };
  sortOrder: number;
  openTimes?: {
    [key: string]: string;
  };
  defaultPhoneRegion?: CountryCode;
  overwriteOpenTimes?: {
    [key: string]: string;
  };
  googleReviewLink?: string;
}

export interface ServerLocation {
  party_id: string;
  is_default: boolean;
  name: string;
  alias: string;
  address: {
    line_1: string;
    line_2: string;
    city: string;
    county: string;
    postcode: string;
    country: string;
  };
  contact: { email: string; phone_number: string };
  tzinfo: string;
  external_ref: string;
  sort_order: number;
  id: string;
  metadata: {
    open_hours: {
      [key: string]: string;
    };
    special_close_hours: {
      [key: string]: string;
    };
    google_review_link?: string;
    default_phone_region?: CountryCode;
  } | null;
}
