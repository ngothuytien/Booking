import { isServer } from "@tanstack/react-query";
import { ServerLocation } from "src/models/Location";
import { createRepository } from "src/utilities/createRepository";

const LocationRepository = createRepository(
  {
    baseURL: `${isServer ? process.env.NEXTAUTH_URL : ""}/api/locations`,
  },
  {
    get(api, partyId?: string) {
      return api.get<ServerLocation[]>("", {
        party_id: partyId,
      });
    },
  }
);

export default LocationRepository;
