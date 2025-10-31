import { isServer } from "@tanstack/react-query";
import {
  CreateCheckoutRequest,
  CreateCheckoutResponse,
  GetCheckoutResponse,
  GetCheckoutsRequest,
  GetCheckoutsResponse,
  UpdateCheckoutRequest,
  UpdateCheckoutResponse,
  transactionSummaryItem,
} from "src/app/[locale]/checkout/models/Checkout";
import { createRepository } from "src/utilities/createRepository";

const CheckoutRepository = createRepository(
  {
    baseURL: `${isServer ? process.env.NEXTAUTH_URL : ""}/api/checkouts/`,
  },
  {
    get(api, data: GetCheckoutsRequest) {
      return api.get<GetCheckoutsResponse>("", {
        ...data,
      });
    },
    getOne(api, id: string) {
      return api.get<GetCheckoutResponse>(`/${id}`);
    },
    async create(api, data: CreateCheckoutRequest) {
      return api.put<CreateCheckoutResponse>("", data);
    },
    update(api, id: string, data: UpdateCheckoutRequest) {
      return api.patch<UpdateCheckoutResponse>(`/${id}`, data);
    },

    post(api, data: any) {
      return api.post<GetCheckoutsResponse>("", data);
    },
    transactions(api, data: any) {
      return api.post<transactionSummaryItem[]>(
        `/transactions/${data.party_id}/${data.location_id}`,
        data
      );
    },

    delete(api, id: string) {
      return api.delete(`/${id}`);
    },
  }
);

export default CheckoutRepository;
