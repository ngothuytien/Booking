import { isServer } from "@tanstack/react-query";
import {
  CreateClientRequest,
  CreateClientResponse,
  GetClientRequest,
  GetClientsResponse,
} from "src/app/[locale]/appointment/models/client";
import { createRepository } from "src/utilities/createRepository";

const ClientRepository = createRepository(
  {
    baseURL: `${isServer ? process.env.NEXTAUTH_URL : ""}/api/customers`,
  },
  {
    get(api, data: GetClientRequest) {
      return api.get<GetClientsResponse>("", {
        ...data,
      });
    },

    create(api, data: CreateClientRequest) {
      return api.post<CreateClientResponse>("", data);
    },
  }
);

export default ClientRepository;
