import { Category } from "src/app/[locale]/services/models/Category";
import { ServiceCategory } from "src/app/[locale]/services/models/Service";
import createTransformer from "src/utilities/createTransformer";

export const transformServiceCategoryToProductCategory = createTransformer<
  ServiceCategory,
  Category
>({
  id: "id",
  party_id: "partyId",
  name: "name",
  location_id: "locationId",
});

export const transformProductCategoryToServiceCategory = createTransformer<
  Category,
  ServiceCategory
>({
  id: "id",
  partyId: "party_id",
  name: "name",
  locationId: "location_id",
});
