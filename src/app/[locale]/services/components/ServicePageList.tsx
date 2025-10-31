"use client";

import { PlusOutlined } from "@ant-design/icons";
import { Empty } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import ServiceCategoryAddModal from "src/app/[locale]/services/components/ServiceCategoryAddModal";
import ServiceListByCategory from "src/app/[locale]/services/components/ServiceListByCategory";
import ServiceListWithCategoryFilter from "src/app/[locale]/services/components/ServiceListWithCategoryFilter";
import useFetchServicesByCategories from "src/app/[locale]/services/hooks/useFetchServicesByCategories";
import { ServicesByCategory } from "src/app/[locale]/services/models/Service";
import AppMainLoading from "src/components/AppMainLoading";
import DashboardPageContent from "src/components/DashboardLayout/DashboardPageContent";
import AppEmpty from "src/components/base/AppEmpty";
import AppFloatButton from "src/components/base/AppFloatButton";
import { AppInputSearch } from "src/components/base/AppInput";
import { useToggle } from "src/hooks/useToggle";
import { useWindowSize } from "src/hooks/useWindowSize";
import { normalizeString } from "src/utilities/string";
import tw, { styled } from "twin.macro";

interface ServicesListPageProps {
  servicesByCategories?: ServicesByCategory[];
}

const ServicesListPage = ({
  servicesByCategories: initialData,
}: ServicesListPageProps) => {
  const t = useTranslations();

  // Handle select category
  const [selectedCateId, setSelectedCateId] = useState<number | string>();

  // Handle query services
  const {
    servicesByCategories,
    queryState: { isLoading },
  } = useFetchServicesByCategories({
    initialData,
  });

  useEffect(() => {
    setSelectedCateId(servicesByCategories[0]?.id);
  }, [servicesByCategories]);

  // Handle search - local search
  const [searchText, setSearchText] = useState("");

  const filteredServicesByCategories: ServicesByCategory[] = useMemo(() => {
    if (!searchText.length) {
      return servicesByCategories;
    }

    return servicesByCategories
      .map<ServicesByCategory | undefined>((cate) => {
        if (!cate.id || cate.id === process.env.NEXT_PUBLIC_ALL_CAT_ID) {
          return undefined;
        }

        const services = cate.services.filter((service) =>
          normalizeString(service.name)
            .toLocaleLowerCase()
            .includes(normalizeString(searchText).toLocaleLowerCase())
        );

        if (services.length) {
          return {
            id: cate.id,
            name: cate.name,
            partyId: cate.partyId,
            locationId: cate.locationId,
            services,
          };
        }

        return undefined;
      })
      .filter(
        (cate) =>
          cate !== undefined &&
          cate.id !== process.env.NEXT_PUBLIC_POPULAR_CAT_ID
      ) as ServicesByCategory[];
  }, [searchText, servicesByCategories]);

  // Handle show list with category filter
  const windowSize = useWindowSize();
  const showListWithCategoryFilter = windowSize.width >= 768 && !searchText;

  // Handle float button
  const {
    state: floatButtonOpened,
    off: closeFloatButton,
    change: changeFloatButtonOpened,
  } = useToggle();

  // Handle create category
  const {
    state: createModalOpened,
    on: openCreateCategory,
    off: closeCreateCategory,
  } = useToggle();

  if (isLoading) {
    return <AppMainLoading state={true} />;
  }

  return (
    <DashboardPageContent
      title={t("services.screen_list.title")}
      extra={
        <AppInputSearch
          placeholder={t("services.screen_list.search_box_placeholder")}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="sm:!w-80"
        />
      }
    >
      {filteredServicesByCategories.length > 0 ? (
        <>
          {showListWithCategoryFilter ? (
            <ServiceListWithCategoryFilter
              servicesByCategories={filteredServicesByCategories}
              selectedCateId={selectedCateId}
              onSelectCate={setSelectedCateId}
            />
          ) : (
            <ServiceListByCategory
              servicesByCategories={filteredServicesByCategories}
              collapsible={!searchText}
              selectedCateId={searchText ? undefined : selectedCateId}
              onSelectCate={setSelectedCateId}
            />
          )}
        </>
      ) : (
        <AppEmpty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <span className="text-neutral-200 text-sm">
              {t("services.not_found")}
            </span>
          }
        />
      )}

      <StyledFloatButtonGroup
        open={floatButtonOpened}
        onOpenChange={changeFloatButtonOpened}
        trigger="click"
        icon={<PlusOutlined />}
        closeIcon={<PlusOutlined rotate={45} />}
        className="!sticky right-8 bottom-10 !ml-auto top-[calc(100%-5rem)]"
        type="primary"
      >
        <AppFloatButton
          type="primary"
          description={t("services.screen_list.add_service")}
          shape="square"
          href="/services/add"
        />
        <AppFloatButton
          type="default"
          description={t("services.screen_list.add_category")}
          shape="square"
          onClick={() => {
            closeFloatButton();
            openCreateCategory();
          }}
        />
      </StyledFloatButtonGroup>

      <ServiceCategoryAddModal
        open={createModalOpened}
        onCancel={closeCreateCategory}
        onSuccess={closeCreateCategory}
      />
    </DashboardPageContent>
  );
};

export default ServicesListPage;

const StyledFloatButtonGroup = styled(AppFloatButton.Group)`
  .ant-float-btn-group-wrap {
    ${tw`!absolute bottom-9 right-0`}

    .ant-float-btn {
      ${tw`min-w-full !w-auto !whitespace-nowrap !rounded-lg ml-auto`}
      .ant-float-btn-body {
        ${tw`!w-auto !rounded-lg py-3 px-4`}
        .ant-float-btn-description {
          ${tw`font-bold text-lg`}
        }
      }

      &.ant-float-btn-default {
        .ant-float-btn-body {
          ${tw`hover:!bg-white-bg`}
        }
      }
    }
  }

  .ant-float-btn-icon {
    svg {
      ${tw`transition-all duration-300`}
    }
  }
`;
