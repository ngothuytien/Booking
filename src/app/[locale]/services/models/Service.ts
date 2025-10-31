import { Staff } from "src/app/[locale]/staffs/models/Staff";
import { AppUploadImage } from "src/components/base/AppUpload";

export interface ServiceItem {
  id: string;
  name: string;
  duration: number;
  color: string;
  price: number;
  priceType: string;
  priceUnit: string;
}

export interface ServicesByCategory extends ServiceCategory {
  services: ServiceItem[];
}

export interface ServiceCategory {
  id: string;
  name: string;
  partyId: string;
  locationId: string;
}

export enum ServicePriceType {
  Fixed = "fixed",
  From = "from",
}

export interface Service {
  id: number;
  name: string;
  description: string;
  category?: string | number | null;
  categoryName?: string;
  price: number;
  priceType: ServicePriceType;
  minutes: number;
  hours: number;
  color?: string;
  staffs?: (string | number)[];
  allStaffs?: ServiceStaffItem[];
  media?: [AppUploadImage] | string;
  popular?: boolean;
  status?: "ACTIVE";
  priceUnit?: string;
  partyId?: string;
  locationId: string;
}

export interface ServiceStaffItem extends Staff {
  assigned: boolean;
}
