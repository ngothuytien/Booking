import { Location, ServerLocation } from "src/models/Location";
import createTransformer from "src/utilities/createTransformer";

export const transformServerLocationToLocation = createTransformer<
  ServerLocation,
  Location
>({
  id: "id",
  name: "name",
  address: (add) => add.line_1 + (add.line_2 ? `, ${add.line_2}` : ""),
  contact: (contact) => ({
    email: contact.email,
    phoneNumber: contact.phone_number,
  }),
  isDefault: "is_default",
  sortOrder: "sort_order",
  openTimes(_, value) {
    return value.metadata?.open_hours;
  },
  overwriteOpenTimes(_, value) {
    return value.metadata?.special_close_hours;
  },
  googleReviewLink(_, value) {
    return value.metadata?.google_review_link;
  },
  defaultPhoneRegion: (_, value) => value.metadata?.default_phone_region,
});
