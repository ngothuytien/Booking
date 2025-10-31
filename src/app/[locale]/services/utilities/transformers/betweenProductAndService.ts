import { Product } from "src/app/[locale]/services/models/Product";
import { Service, ServiceItem } from "src/app/[locale]/services/models/Service";
import {
  transformServerStaffToStaff,
  transformStaffToServerStaff,
} from "src/app/[locale]/staffs/utilities/transformers/betweenStaffAndServerStaff";
import createTransformer from "src/utilities/createTransformer";
import { getHoursAndMinutes } from "src/utilities/dateTime";

export const transformProductToService = createTransformer<Product, Service>({
  id: "id",
  name: "name",
  popular: "is_popular",
  price: "price",
  priceType: "price_type",
  staffs: (staffs) => {
    return (
      staffs?.filter((staff) => staff.assigned)?.map((staff) => staff.id) ?? []
    );
  },
  color: "color",
  description: "desc",
  category: "category_id",
  categoryName: "category_name",
  status: "status",
  priceUnit: "price_unit",
  partyId: "party_id",
  minutes(value) {
    return getHoursAndMinutes(value.duration_in_minutes).minutes;
  },
  hours(value) {
    return getHoursAndMinutes(value.duration_in_minutes).hours;
  },
  allStaffs(value) {
    return value.staffs
      ? value.staffs.map((staff) => {
          return Object.assign(transformServerStaffToStaff(staff), {
            assigned: staff.assigned,
          });
        })
      : undefined;
  },
  locationId: "location_id",
});

export const transformServiceToProduct = createTransformer<Service, Product>({
  id: "id",
  name: "name",
  is_popular: "popular",
  price: "price",
  price_type: "priceType",
  staff_ids: "staffs",
  color: "color",
  desc: (source) => {
    return source.popular ? source.description : "";
  },
  category_id: "category",
  category_name: "categoryName",
  status: "status",
  price_unit: "priceUnit",
  image(value) {
    return typeof value.media === "string"
      ? value.media.split(",", 2)[1]
      : undefined;
  },
  image_type(value) {
    if (typeof value.media === "string") {
      return value.media.split(";", 2)[0].split("/", 2)[1];
    }
  },
  duration_in_minutes(value) {
    return value.hours * 60 + value.minutes;
  },
  party_id: "partyId",
  staffs(_, value) {
    return value.allStaffs
      ? value.allStaffs.map((staff) => {
          return Object.assign(transformStaffToServerStaff(staff), {
            assigned: staff.assigned,
          });
        })
      : undefined;
  },
  location_id: "locationId",
});

export const transformProductToServiceItem = createTransformer<
  Product,
  ServiceItem
>({
  id: "id",
  name: "name",
  duration: "duration_in_minutes",
  price: "price",
  priceType: "price_type",
  priceUnit: "price_unit",
  color: "color",
});
