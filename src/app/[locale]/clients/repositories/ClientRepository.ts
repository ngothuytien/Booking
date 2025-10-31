import { isServer } from "@tanstack/react-query";
import {
  CreateClientRequest,
  CreateClientResponse,
  GetClientResponse,
  GetClientsRequest,
  GetClientsResponse,
  UpdateClientRequest,
  UpdateClientResponse,
} from "src/app/[locale]/clients/models/Client";
import { createRepository } from "src/utilities/createRepository";

const ClientRepository = createRepository(
  {
    baseURL: `${isServer ? process.env.NEXTAUTH_URL : ""}/api/customers`,
  },
  {
    get(api, params: GetClientsRequest) {
      return api.get<GetClientsResponse>("", params);
    },
    getOne(api, id: string, locationId: string, partyId: string) {
      return api.get<GetClientResponse>(`/${id}`, {
        locationId,
        partyId,
      });
    },
    create(api, data: CreateClientRequest) {
      return api.post<CreateClientResponse>("", data);
    },
    update(api, id: string, data: UpdateClientRequest) {
      return api.patch<UpdateClientResponse>(`/${id}`, data, {
        headers: {
          "Content-Type": "application/json-patch+json",
        },
      });
    },
    delete(api, id: string) {
      return api.delete(`/${id}`);
    },
    addImage(api, id: string, images: File[]) {
      return api.post(
        `/${id}/images`,
        { images },
        {
          contentType: "form-data",
        }
      );
    },
    removeImage(api, id: string, imageId: string) {
      return api.delete(`/${id}/images/${imageId}`);
    },
  }
);

export default ClientRepository;
