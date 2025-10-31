import { useQuery } from "@tanstack/react-query";
import { ServicesByCategory } from "src/app/[locale]/services/models/Service";
import ProductCategoryRepository from "src/app/[locale]/services/repositories/ProductCategoryRepository";
import { transformCategoryWithProductToServiceByCategory } from "src/app/[locale]/services/utilities/transformers/betweenCategoryWithProductAndServiceByCategory";
import useLocation from "src/hooks/useLocation";
import usePartyId from "src/hooks/usePartyId";

export interface UseFetchServicesByCategoriesProps {
  enabled?: boolean;
  initialData?: ServicesByCategory[];
  onSuccess?: (servicesByCategories: ServicesByCategory[]) => void;
  includeEmptyCategories?: boolean;
}

export default function useFetchServicesByCategories(
  {
    enabled,
    initialData,
    onSuccess,
    includeEmptyCategories,
  }: UseFetchServicesByCategoriesProps = {
    enabled: true,
    includeEmptyCategories: true,
  }
) {
  const partyId = usePartyId();
  const { currentLocation } = useLocation();

  const { data: servicesByCategories = [], ...queryState } = useQuery({
    queryKey: [
      "categories",
      currentLocation?.id,
      partyId,
      includeEmptyCategories,
    ],
    enabled: !!partyId && !!currentLocation?.id && enabled,
    initialData: () => (initialData?.length ? initialData : undefined),
    queryFn: () => {
      return ProductCategoryRepository.get({
        partyId,
        locationId: currentLocation?.id,
        includeProducts: true,
        includeEmptyCategories,
      })
        .then((res) => res.json())
        .then((cates) => {
          const mappedCates = cates.data.map((cate) =>
            transformCategoryWithProductToServiceByCategory(cate)
          );
          onSuccess?.(mappedCates);
          return mappedCates;
        });
    },
  });

  return {
    servicesByCategories,
    queryState,
  };
}
