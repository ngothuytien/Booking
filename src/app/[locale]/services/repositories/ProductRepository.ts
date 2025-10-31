import { isServer } from "@tanstack/react-query";
import {
  CreateProductRequest,
  CreateProductResponse,
  GetProductResponse,
  UpdateProductRequest,
  UpdateProductResponse,
} from "src/app/[locale]/services/models/Product";
import { createRepository } from "src/utilities/createRepository";

const ProductRepository = createRepository(
  {
    baseURL: `${isServer ? process.env.NEXTAUTH_URL : ""}/api/products`,
  },
  {
    getOne(api, id: string) {
      return api.get<GetProductResponse>(`/${id}`);
    },
    create(api, data: CreateProductRequest) {
      return api.post<CreateProductResponse>("", data);
    },
    update(api, id: string, data: UpdateProductRequest) {
      return api.patch<UpdateProductResponse>(`/${id}`, data, {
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

export default ProductRepository;
