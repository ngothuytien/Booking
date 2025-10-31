import { BaseResponse } from "src/models/BaseRequest";

export interface Client {
  party_id: string;
  name: string;
  phone: string;
  email?: string;
  dob: string;
}

export interface ClientItem extends ServerClient {}

export interface ServerClient {
  id: string;
  party_id: string;
  name?: string;
  phone?: string;
  email?: string;
  status?: string;
  dob?: string;
}

export interface GetClientRequest {
  partyId?: string;
  phoneNumber?: string;
}
export type GetClientsResponse = BaseResponse<ServerClient[]>;

export type CreateClientRequest = Omit<ServerClient, "id"> & {};

export type CreateClientResponse = BaseResponse<ServerClient>;
