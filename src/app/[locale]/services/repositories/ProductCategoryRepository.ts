import { isServer } from "@tanstack/react-query";
import {
  CreateCategoryRequest,
  CreateCategoryResponse,
  GetCategoriesRequest,
  GetCategoriesResponse,
  UpdateCategoryRequest,
  UpdateCategoryResponse,
} from "src/app/[locale]/services/models/Category";
import { createRepository } from "src/utilities/createRepository";

const ProductCategoryRepository = createRepository(
  {
    baseURL: `${isServer ? process.env.NEXTAUTH_URL : ""}/api/categories`,
  },
  {
    get(api, data: GetCategoriesRequest) {
      return api.get<GetCategoriesResponse>("", {
        ...data,
      });
    },
    create(api, data: CreateCategoryRequest) {
      return api.post<CreateCategoryResponse>("", data);
    },
    update(api, id: string, data: UpdateCategoryRequest) {
      return api.patch<UpdateCategoryResponse>(`/${id}`, data, {
        headers: {
          "Content-Type": "application/json-patch+json",
        },
      });
    },
    delete(api, id: string) {
      return api.delete(`/${id}`);
    },
  }
);

export default ProductCategoryRepository;
