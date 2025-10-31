import { Product } from "src/app/[locale]/services/models/Product";
import { BaseResponse } from "src/models/BaseRequest";
import { JsonPatchOperators } from "src/models/JsonPatch";

export interface Category {
  id: string;
  name: string;
  party_id: string;
  location_id: string;
}

export interface CategoryWithProducts extends Category {
  products?: Product[];
}

export interface GetCategoriesRequest {
  partyId?: string;
  locationId?: string;
  includeProducts?: boolean;
  includeEmptyCategories?: boolean;
}
export type GetCategoriesResponse = BaseResponse<CategoryWithProducts[]>;

export type CreateCategoryRequest = Omit<Category, "id">;
export type CreateCategoryResponse = BaseResponse<CategoryWithProducts>;

export type UpdateCategoryRequest = {
  operations: JsonPatchOperators;
};
export type UpdateCategoryResponse = BaseResponse<CategoryWithProducts>;
