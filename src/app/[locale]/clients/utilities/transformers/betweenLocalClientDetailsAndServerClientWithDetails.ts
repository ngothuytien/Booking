import dayjs from "dayjs";
import {
  LocalClientWithDetails,
  ServerClientWithDetails,
} from "src/app/[locale]/clients/models/Client";
import createTransformer from "src/utilities/createTransformer";

export const transformServerClientDetailsToLocalClientDetails =
  createTransformer<ServerClientWithDetails, LocalClientWithDetails>({
    id: "id",
    fullName: "name",
    phoneNumber: "phone",
    email: "email",
    partyId: "party_id",
    birthday: (values) => (values.dob ? dayjs(values.dob) : undefined),
    address: "address",
    note: "note",
    reservations: "reservations",
    transactions: "transactions",
    images: "images",
    status: "status",
  });
