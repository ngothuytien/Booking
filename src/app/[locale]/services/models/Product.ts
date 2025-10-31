import { ServerStaff } from "src/app/[locale]/staffs/models/Staff";
import { BaseResponse } from "src/models/BaseRequest";
import { JsonPatchOperators } from "src/models/JsonPatch";

export interface Product {
  id: string;
  party_id?: string;
  location_id?: string;
  name: string;
  is_popular: boolean;
  category_id: string;
  category_name: string;
  duration_in_minutes: number;
  price_type?: string;
  price_unit?: string;
  price: number;
  color: string;
  image_type?: string;
  image_url?: string;
  image?: string;
  desc: string;
  staff_ids?: string[];
  status?: string;
  staffs?: ProductStaff[];
}

export interface ProductStaff extends ServerStaff {
  assigned: boolean;
}

export type GetProductResponse = BaseResponse<Product>;

export interface UpdateProductRequest {
  operations: JsonPatchOperators;
}
export type UpdateProductResponse = BaseResponse<Product>;

export type CreateProductRequest = Omit<Product, "id">;
export type CreateProductResponse = BaseResponse<Product>;
