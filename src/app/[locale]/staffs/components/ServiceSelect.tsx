"use client";

import { LeftOutlined } from "@ant-design/icons";
import { CheckboxOptionType, Grid } from "antd";
import { CheckboxChangeEvent } from "antd/lib/checkbox";
import { CheckboxValueType, GroupContext } from "antd/lib/checkbox/Group";
import { useTranslations } from "next-intl";
import { useMergedState } from "rc-util";
import {
  MouseEventHandler,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import ServiceListByCategory from "src/app/[locale]/services/components/ServiceListByCategory";
import useFetchServicesByCategories from "src/app/[locale]/services/hooks/useFetchServicesByCategories";
import { ServicesByCategory } from "src/app/[locale]/services/models/Service";
import AppButton from "src/components/base/AppButton";
import AppCheckbox from "src/components/base/AppCheckbox";
import AppEmpty from "src/components/base/AppEmpty";
import { AppInputSearch } from "src/components/base/AppInput";
import AppModal from "src/components/base/AppModal";
import ChevronRight from "src/components/icons/ChevronRight";
import NotificationGroup from "src/components/icons/NotificationGroup";
import { useDebounceState } from "src/hooks/useDebounceState";
import { useDidUpdate } from "src/hooks/useDidUpdate";
import useSelectAll from "src/hooks/useSelectAll";
import { useToggle } from "src/hooks/useToggle";
import { formatDuration } from "src/utilities/dateTime";
import { formatCurrency } from "src/utilities/number";
import { normalizeString } from "src/utilities/string";
import { twMerge } from "tailwind-merge";
import tw, { styled } from "twin.macro";

const cateBlacklist = [
  process.env.NEXT_PUBLIC_ALL_CAT_ID,
  process.env.NEXT_PUBLIC_POPULAR_CAT_ID,
];

interface ServiceSelectProps {
  value?: string[];
  onChange?: (value: string[]) => void;
  className?: string;
}

const ServiceSelect = ({ value, onChange, className }: ServiceSelectProps) => {
  const t = useTranslations();

  const { servicesByCategories } = useFetchServicesByCategories();

  // Filter services by categories
  const filteredServicesByCategories = useMemo(() => {
    return servicesByCategories.filter(
      ({ id, services }) => !cateBlacklist.includes(id) && services.length > 0
    );
  }, [servicesByCategories]);

  // Handle value
  const [mergedValue, setMergedValue] = useMergedState<string[]>(
    () => value ?? [],
    {
      value,
    }
  );

  const selectedServicesByCategories = useMemo(() => {
    return filteredServicesByCategories
      .map<ServicesByCategory | undefined>((cate) => {
        if (!cate.id) {
          return undefined;
        }

        const services = cate.services.filter((service) =>
          mergedValue.includes(service.id)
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
      .filter((cate) => cate !== undefined) as ServicesByCategory[];
  }, [mergedValue, filteredServicesByCategories]);

  // Handle select service modal open
  const {
    state: selectServiceModalOpened,
    on: openSelectServiceModal,
    off: closeSelectServiceModal,
  } = useToggle();

  return (
    <div className={className}>
      {mergedValue.length === 0 ? (
        <AppEmpty
          imageStyle={{ height: "auto" }}
          image={<NotificationGroup className="text-5xl !text-neutral-400" />}
          description={
            <span className="text-neutral-200 text-sm inline-block max-w-80 mt-2">
              {t("staff.no_service_assigned")}
            </span>
          }
          className="mt-8"
        >
          <AppButton
            type="default"
            fill="outlined"
            shape="default"
            size="lg"
            className={twMerge(
              "!text-primary-green-100 [&:not(:disabled)]:hover:!text-primary-green-200",
              "!text-base !font-bold !px-6"
            )}
            onClick={openSelectServiceModal}
          >
            {t("staff.assign_services")}
          </AppButton>
        </AppEmpty>
      ) : (
        <>
          <StyledServiceListByCategory
            servicesByCategories={selectedServicesByCategories}
            collapsible={false}
            canEditCategory={false}
            canEditService={false}
            className="mx-4"
          />
          <div className="text-center mt-14">
            <AppButton
              type="primary"
              fill="outlined"
              size="lg"
              onClick={openSelectServiceModal}
              className="!text-base !font-bold !px-9"
            >
              {t("services.edit_title")}
            </AppButton>
          </div>
        </>
      )}

      <SelectServiceModal
        servicesByCategories={filteredServicesByCategories}
        open={selectServiceModalOpened}
        value={mergedValue}
        onChange={(newValue) => {
          setMergedValue(newValue);
          onChange?.(newValue);
        }}
        onCancel={closeSelectServiceModal}
      />
    </div>
  );
};

export default ServiceSelect;

const StyledServiceListByCategory = styled(ServiceListByCategory)`
  .ant-collapse-header {
    ${tw`!pb-0`}
  }
  .ant-collapse-content-box {
    ${tw`!pt-0`};
    padding-block: 0 !important;
  }

  .ant-collapse-item + .ant-collapse-item {
    ${tw`border-t border-t-neutral-400`}
  }
`;

interface SelectServiceModalProps {
  servicesByCategories: ServicesByCategory[];
  value?: string[];
  open?: boolean;
  onCancel?: () => void;
  onChange?: (value: string[]) => void;
}

const SelectServiceModal = ({
  value,
  servicesByCategories,
  open,
  onCancel,
  onChange,
}: SelectServiceModalProps) => {
  const t = useTranslations();
  const { xl } = Grid.useBreakpoint();

  // Handle search
  const [searchText, setSearchText] = useDebounceState("", { wait: 200 });

  const filteredServicesByCategories: ServicesByCategory[] = useMemo(() => {
    if (!searchText.length) {
      return servicesByCategories;
    }

    return servicesByCategories
      .map<ServicesByCategory | undefined>((cate) => {
        if (!cate.id) {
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
      .filter((cate) => cate !== undefined) as ServicesByCategory[];
  }, [searchText, servicesByCategories]);

  const filteredServiceIds = useMemo(() => {
    return filteredServicesByCategories
      .flatMap((cate) => cate.services)
      .map((service) => service.id);
  }, [filteredServicesByCategories]);

  useEffect(() => {
    if (!open) {
      setSearchText("");
    }
  }, [open]);

  // Handle value
  const [mergedValue, setMergedValue] = useState<string[]>(() => value ?? []);

  const options: CheckboxOptionType[] = useMemo(() => {
    return servicesByCategories.flatMap((cate) =>
      cate.services.map((service) => ({
        value: service.id,
        label: service.name,
      }))
    );
  }, [servicesByCategories]);

  const handleToggleAllCategoryServices = (
    checked: boolean,
    category: ServicesByCategory
  ) => {
    if (checked) {
      setMergedValue((current) => {
        return [
          ...current,
          ...category.services
            .filter(({ id }) => !current.includes(id))
            .map(({ id }) => id),
        ];
      });
    } else {
      setMergedValue((current) => {
        return current.filter(
          (value) => !category.services.some(({ id }) => id === value)
        );
      });
    }
  };

  const handleChange = (value: CheckboxValueType[]) => {
    if (searchText.length === 0) {
      setMergedValue(value as string[]);
      return;
    }

    setMergedValue((current) => {
      return current
        .filter((value) => !filteredServiceIds.includes(value))
        .concat(value as string[]);
    });
  };

  useDidUpdate(() => {
    setMergedValue(value ?? []);
  }, [value]);

  // Handle show select all
  const showSelectAll = searchText.length === 0;

  const selectedCount = useMemo(() => {
    return mergedValue.length;
  }, [mergedValue]);

  return (
    <AppModal
      title={
        <div className="flex items-center gap-5 -mx-2 sm:mx-0">
          <LeftOutlined
            className="text-2xl cursor-pointer xl:hidden"
            onClick={onCancel}
          />
          {t("staff.select_service_modal.title")}
        </div>
      }
      open={open}
      onCancel={onCancel}
      footer={null}
      width={900}
      mobileStyle="fullscreen"
      closable={xl}
      centered
    >
      <div className="-mx-2 -mb-4 sm:mb-0 sm:mx-0">
        <AppInputSearch
          className="sm:!bg-white-bg "
          placeholder={t("services.screen_list.search_box_placeholder")}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          allowClear
        />
        <div className="mt-4 h-[calc(100dvh-200px)] sm:h-[calc(100dvh-250px)] overflow-auto mb-4 -mx-4 sm:-mx-6 px-4 sm:px-6">
          <AppCheckbox.Group
            options={options}
            value={mergedValue}
            onChange={handleChange}
            checkAllLabel={(value, options) => (
              <span className="font-bold text-base">
                {value?.length === options.length
                  ? "Deselect all"
                  : `Select all`}
              </span>
            )}
            className="flex-col w-full"
          >
            {(checkAllNode) => {
              return (
                <>
                  {showSelectAll && (
                    <div className="py-4 border-b border-b-neutral-400 mb-1">
                      {checkAllNode}
                    </div>
                  )}
                  {filteredServicesByCategories.map((cate) => {
                    return (
                      <ServiceCategoryServicesCheckboxList
                        key={cate.id}
                        category={cate}
                        onCheckAllChange={handleToggleAllCategoryServices}
                        showSelectAll={showSelectAll}
                        collapsible={showSelectAll}
                      />
                    );
                  })}
                </>
              );
            }}
          </AppCheckbox.Group>
        </div>

        <AppButton
          type="primary"
          size="lg"
          fill="full"
          onClick={(e) => {
            if (searchText.length > 0) {
              const target = e.target as HTMLButtonElement;
              target.blur();
              setSearchText("");
              return;
            }

            onCancel?.();
            onChange?.(mergedValue);
          }}
          disabled={mergedValue.length === 0}
          block
        >
          {t("actions.select")} ({selectedCount})
        </AppButton>
      </div>
    </AppModal>
  );
};

function ServiceCategoryServicesCheckboxList({
  category,
  onCheckAllChange,
  showSelectAll = true,
  collapsible = true,
}: {
  category: ServicesByCategory;
  showSelectAll?: boolean;
  collapsible?: boolean;
  onCheckAllChange?: (checked: boolean, category: ServicesByCategory) => void;
}) {
  const allValues = useMemo(() => {
    return category.services.map(({ id }) => id);
  }, [category.services]);

  const checkboxGroupContext = useContext(GroupContext);

  const selectedValues = useMemo(() => {
    return (checkboxGroupContext?.value ?? []).filter((val: any) =>
      allValues.includes(val)
    );
  }, [checkboxGroupContext?.value, allValues]);

  const { indeterminate, selectedAll } = useSelectAll({
    allValues,
    selectedValues,
  });

  const handleCheckAllChange = (event: CheckboxChangeEvent) => {
    onCheckAllChange?.(event.target.checked, category);
  };

  // Handle show list service
  const { state: show, toggle } = useToggle(true);

  const handleToggle: MouseEventHandler<HTMLDivElement> = (e) => {
    const target = e.target as HTMLElement;
    if (
      e.defaultPrevented ||
      target.closest(".ant-checkbox-wrapper") ||
      !collapsible
    ) {
      return;
    }

    toggle();
  };

  return (
    <div>
      <div
        className={twMerge(
          "flex justify-between items-center pr-1",
          collapsible && "cursor-pointer"
        )}
        onClick={handleToggle}
      >
        {showSelectAll ? (
          <AppCheckbox
            checked={selectedAll}
            indeterminate={indeterminate}
            className="flex items-center !py-3 leading-none"
            onChange={handleCheckAllChange}
            skipGroup
          >
            <h5 className="block max-w-full text-ellipsis line-clamp-1 font-bold">
              {category.name}
            </h5>
          </AppCheckbox>
        ) : (
          <h5 className="block max-w-full text-ellipsis line-clamp-1 font-bold py-3">
            {category.name}
          </h5>
        )}

        {collapsible && (
          <ChevronRight
            className={twMerge(
              "transition-all duration-300",
              show ? "-rotate-90" : "rotate-90"
            )}
          />
        )}
      </div>

      <div
        className={twMerge(
          "grid transition-all duration-500",
          show || !collapsible ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <div className="overflow-hidden">
          {category.services.map((service) => (
            <AppCheckbox
              key={service.id}
              value={service.id}
              className="!flex items-center !py-2 border-b border-b-neutral-400 last:border-b-0 pl-7"
              preserve
            >
              <div className="w-full flex justify-between items-center gap-4">
                <div
                  className="border-l-4 min-h-8 pl-4 flex items-center line-clamp-2 !leading-none"
                  style={{
                    borderLeftColor: service.color,
                  }}
                >
                  {service.name}
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm">{formatCurrency(service.price)}</p>
                    <p className="text-xs text-neutral-300">
                      {formatDuration(service.duration)}
                    </p>
                  </div>
                </div>
              </div>
            </AppCheckbox>
          ))}
        </div>
      </div>
    </div>
  );
}
