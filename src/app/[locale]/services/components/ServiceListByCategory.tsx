"use client";

import { useMemo, useState } from "react";
import ServiceCategoryUpdateModal from "src/app/[locale]/services/components/ServiceCategoryUpdateModal";
import ServiceList from "src/app/[locale]/services/components/ServiceList";
import {
  ServiceCategory,
  ServicesByCategory,
} from "src/app/[locale]/services/models/Service";
import AppCollapse from "src/components/base/AppCollapse";
import ChevronLeft from "src/components/icons/ChevronLeft";
import Edit from "src/components/icons/Edit";
import { useToggle } from "src/hooks/useToggle";
import tw, { styled } from "twin.macro";

interface ServiceListByCategoryProps {
  servicesByCategories: ServicesByCategory[];
  collapsible?: boolean;
  selectedCateId?: number | string;
  onSelectCate?: (cateId: string | number) => void;
  canEditService?: boolean;
  canEditCategory?: boolean;
  className?: string;
}

const ServiceListByCategory = ({
  servicesByCategories,
  collapsible = false,
  selectedCateId,
  onSelectCate,
  canEditCategory: inputCanEditCategory = true,
  canEditService = true,
  className,
}: ServiceListByCategoryProps) => {
  const categoryKeys = useMemo(() => {
    return servicesByCategories.map((cate) => cate.id || cate.name);
  }, [servicesByCategories]);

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
    return inputCanEditCategory && id && !disabledEditIds.includes(id);
  };

  return (
    <>
      <StyledCollapse
        className={className}
        collapsible={collapsible ? "header" : "disabled"}
        defaultActiveKey={categoryKeys}
        activeKey={collapsible ? selectedCateId : categoryKeys}
        onChange={(key) => onSelectCate?.(Array.isArray(key) ? key[0] : key)}
        items={servicesByCategories.map((cate, index) => ({
          key: cate.id || cate.name,
          showArrow: false,
          label: (
            <div className="flex flex-1 pr-2 max-w-full">
              <span className="inline-block max-w-[calc(100%-20px)] text-ellipsis line-clamp-1">
                {cate.name}
              </span>
              {collapsible && (
                <ChevronLeft className="expand-icon self-start mt-[5px]" />
              )}
            </div>
          ),
          extra: canEditCategory(cate.id) ? (
            <Edit
              className="cursor-pointer !text-neutral-300 text-base hover:!text-primary-green-100"
              onClick={(e) => {
                e.preventDefault();
                editCategory(index);
              }}
            />
          ) : undefined,
          children: (
            <ServiceList services={cate.services} canEdit={canEditService} />
          ),
        }))}
        ghost
        accordion={collapsible}
      />
      {categoryToEdit && (
        <ServiceCategoryUpdateModal
          category={categoryToEdit}
          open={updateCategoryModalOpened}
          onCancel={closeUpdateCategoryModal}
          onSuccess={closeUpdateCategoryModal}
          onDeleteSuccess={closeUpdateCategoryModal}
        />
      )}
    </>
  );
};

export default ServiceListByCategory;

const StyledCollapse = styled(AppCollapse)`
  .ant-collapse-item,
  .ant-collapse-item-disabled {
    .ant-collapse-header {
      ${tw`cursor-auto bg-transparent text-neutral-100 px-0 text-base font-bold flex`}

      .ant-collapse-header-text {
        ${tw`flex-1 line-clamp-1 flex`}
      }

      .expand-icon {
        ${tw`transition-all duration-300 -rotate-90 text-xs ml-2`}
      }
    }

    .ant-collapse-content-box {
      ${tw`px-0 py-0`}
      padding-block: 0;
    }

    &.ant-collapse-item-active {
      .ant-collapse-header {
        .expand-icon {
          ${tw`rotate-90`}
        }
      }
    }
  }
`;
