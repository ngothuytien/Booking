import classNames from "classnames";
import dynamic from "next/dynamic";
import { useCallback, useMemo, useRef, useState } from "react";
import ServiceCategoryUpdateModal from "src/app/[locale]/services/components/ServiceCategoryUpdateModal";
import ServiceList from "src/app/[locale]/services/components/ServiceList";
import {
  ServiceCategory,
  ServicesByCategory,
} from "src/app/[locale]/services/models/Service";
import Edit from "src/components/icons/Edit";
import { useDidUpdate } from "src/hooks/useDidUpdate";
import { useToggle } from "src/hooks/useToggle";

const VerticalScrollBar = dynamic(
  () =>
    import("@ez-kits/scrollbar-react").then(({ VerticalScrollBar }) => ({
      default: VerticalScrollBar,
    })),
  { ssr: false }
);

interface ServiceListWithCategoryFilterProps {
  servicesByCategories: ServicesByCategory[];
  selectedCateId?: number | string;
  onSelectCate?: (cateId: string | number) => void;
}

const ServiceListWithCategoryFilter = ({
  servicesByCategories,
  selectedCateId: inputSelectedCateId,
  onSelectCate,
}: ServiceListWithCategoryFilterProps) => {
  const categoriesContainerRef = useRef<HTMLDivElement>(null);
  const servicesContainerRef = useRef<HTMLDivElement>(null);
  const [selectedCateId, setSelectedCateId] = useState<string | number>(
    () =>
      inputSelectedCateId ??
      (servicesByCategories[0]?.id || servicesByCategories[0]?.name)
  );

  const selectedCat = useMemo(() => {
    return servicesByCategories.find(
      (cate) => cate?.id === selectedCateId || cate?.name === selectedCateId
    );
  }, [selectedCateId, servicesByCategories]);

  const handleSelectCate = useCallback(
    (cateId: number | string) => {
      setSelectedCateId(cateId);
      onSelectCate && onSelectCate(cateId);
    },
    [onSelectCate]
  );

  useDidUpdate(() => {
    if (inputSelectedCateId !== undefined) {
      setSelectedCateId(inputSelectedCateId);
    }
  }, [inputSelectedCateId]);

  // Handle update category
  const [categoryToEditIndex, setCategoryToEditIndex] = useState<number>();
  const {
    state: updateCategoryModalOpened,
    on: openUpdateCategoryModal,
    off: closeUpdateCategoryModal,
  } = useToggle();

  const categoryToEdit = useMemo((): ServiceCategory | undefined => {
    const serviceByCategory =
      categoryToEditIndex !== undefined
        ? servicesByCategories[categoryToEditIndex]
        : undefined;
    return serviceByCategory && serviceByCategory.id
      ? {
          id: serviceByCategory.id,
          name: serviceByCategory.name,
          partyId: serviceByCategory.partyId,
          locationId: serviceByCategory.locationId,
        }
      : undefined;
  }, [categoryToEditIndex, servicesByCategories]);

  const editCategory = (index: number) => {
    setCategoryToEditIndex(index);
    openUpdateCategoryModal();
  };

  const canEditCategory = (id: string) => {
    const disabledEditIds = [
      process.env.NEXT_PUBLIC_NOT_CATEGORIZED_ID,
      process.env.NEXT_PUBLIC_ALL_CAT_ID,
      process.env.NEXT_PUBLIC_POPULAR_CAT_ID,
    ];
    return id && !disabledEditIds.includes(id);
  };

  return (
    <div className="grid grid-cols-3 gap-8 min-h-[calc(100dvh-7.5rem)] sm:-mx-4 sm:pr-4 md:-mb-10">
      <div
        ref={categoriesContainerRef}
        className="border-r border-r-neutral-400 max-h-[calc(100dvh-7.5rem)] overflow-auto no-scrollbar"
      >
        <VerticalScrollBar
          container={categoriesContainerRef}
          className="w-2 rounded bg-neutral-400"
        />
        {servicesByCategories.map((servicesByCategory, index) => {
          const cateId = servicesByCategory.id || servicesByCategory.name;
          return (
            <div
              key={cateId}
              className={classNames(
                "flex justify-between items-center p-4 cursor-pointer hover:bg-neutral-500",
                selectedCateId === cateId && "!bg-neutral-400"
              )}
              onClick={() => handleSelectCate(cateId)}
            >
              <span className="text-base font-bold line-clamp-1 text-ellipsis inline-block overflow-hidden">
                {servicesByCategory.name}
              </span>
              {canEditCategory(servicesByCategory.id) ? (
                <Edit
                  className="text-base !text-neutral-300 cursor-pointer hover:!text-primary-green-100"
                  onClick={() => editCategory(index)}
                />
              ) : null}
            </div>
          );
        })}
      </div>
      <div
        ref={servicesContainerRef}
        className="col-span-2 max-h-[calc(100dvh-7.5rem)] overflow-auto no-scrollbar -mr-8 pr-8"
      >
        <VerticalScrollBar
          container={servicesContainerRef}
          className="w-2 rounded bg-neutral-400"
        />
        <ServiceList services={selectedCat?.services ?? []} />
      </div>
      {categoryToEdit && (
        <ServiceCategoryUpdateModal
          category={categoryToEdit}
          open={updateCategoryModalOpened}
          onCancel={closeUpdateCategoryModal}
          onSuccess={closeUpdateCategoryModal}
          onDeleteSuccess={closeUpdateCategoryModal}
        />
      )}
    </div>
  );
};

export default ServiceListWithCategoryFilter;
