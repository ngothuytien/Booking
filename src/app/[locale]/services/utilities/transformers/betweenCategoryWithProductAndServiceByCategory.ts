import { CategoryWithProducts } from "src/app/[locale]/services/models/Category";
import { ServicesByCategory } from "src/app/[locale]/services/models/Service";
import { transformProductToServiceItem } from "src/app/[locale]/services/utilities/transformers/betweenProductAndService";
import createTransformer from "src/utilities/createTransformer";

export const transformCategoryWithProductToServiceByCategory =
  createTransformer<CategoryWithProducts, ServicesByCategory>({
    id: "id",
    name: "name",
    partyId: "party_id",
    locationId: "location_id",
    services(value) {
      return value.products
        ? value.products.map((product) =>
            transformProductToServiceItem(product)
          )
        : [];
    },
  });
