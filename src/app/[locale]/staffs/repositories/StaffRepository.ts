import { isServer } from "@tanstack/react-query";
import {
  CreateStaffRequest,
  CreateStaffResponse,
  GetStaffResponse,
  GetStaffsRequest,
  GetStaffsResponse,
  UpdateStaffRequest,
  UpdateStaffResponse,
} from "src/app/[locale]/staffs/models/Staff";
import { createRepository } from "src/utilities/createRepository";

const StaffRepository = createRepository(
  {
    baseURL: `${isServer ? process.env.NEXTAUTH_URL : ""}/api/staffs`,
  },
  {
    get(api, data: GetStaffsRequest) {
      return api.get<GetStaffsResponse>("", {
        ...data,
      });
    },
    getOne(api, id: string) {
      return api.get<GetStaffResponse>(`/${id}`);
    },
    create(api, data: CreateStaffRequest) {
      return api.post<CreateStaffResponse>("", data);
    },
    update(api, id: string, data: UpdateStaffRequest) {
      return api.patch<UpdateStaffResponse>(`/${id}`, data, {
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

export default StaffRepository;
