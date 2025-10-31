import dayjs from "dayjs";
import {
  LocalClient,
  ServerClient,
} from "src/app/[locale]/clients/models/Client";
import createTransformer from "src/utilities/createTransformer";

export const transformServerClientToLocalClient = createTransformer<
  ServerClient,
  LocalClient
>({
  id: "id",
  fullName: "name",
  phoneNumber: "phone",
  email: "email",
  partyId: "party_id",
  birthday: (values) => (values.dob ? dayjs(values.dob) : undefined),
  address: "address",
  note: "note",
  status: "status",
});

export const transformLocalClientToServerClient = createTransformer<
  LocalClient,
  ServerClient
>({
  id: "id",
  name: "fullName",
  party_id: "partyId",
  email: "email",
  dob: (values) =>
    values.birthday ? values.birthday.format("YYYY-MM-DD") : undefined,
  phone: "phoneNumber",
  address: "address",
  note: "note",
  status: "status",
});
