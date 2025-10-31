import { isServer } from "@tanstack/react-query";
import {
  CreateReservationResponse,
  EditReservationResponse,
  GetEventResponse,
  GetEventsRequest,
  GetEventsResponse,
  ServerEventsRequest,
  ServerPostTimeReservationRequest,
} from "src/models/Scheduler";
import { createRepository } from "src/utilities/createRepository";

const EventRepository = createRepository(
  {
    baseURL: `${isServer ? process.env.NEXTAUTH_URL : ""}/api/reservations`,
  },
  {
    get(api, data: GetEventsRequest) {
      return api.get<GetEventsResponse>("", {
        ...data,
      });
    },

    getOne(api, id?: string) {
      return api.get<GetEventResponse>(`/${id}`);
    },

    post(api, data: ServerEventsRequest | ServerPostTimeReservationRequest) {
      return api.post<CreateReservationResponse>("", data);
    },

    put(api, id: string, data: ServerEventsRequest) {
      return api.put<EditReservationResponse>(`/${id}`, data);
    },

    delete(api, id?: string) {
      return api.delete(`/${id}`);
    },
  }
);

export default EventRepository;
