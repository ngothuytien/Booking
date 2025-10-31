"use client";

import { useQuery } from "@tanstack/react-query";
import { FormInstance } from "antd";
import { DefaultOptionType } from "antd/lib/select";
import { upperFirst } from "lodash-es";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import {
  Service,
  ServicePriceType,
} from "src/app/[locale]/services/models/Service";
import ProductCategoryRepository from "src/app/[locale]/services/repositories/ProductCategoryRepository";
import useFetchStaffs from "src/app/[locale]/staffs/hooks/useFetchStaffs";
import AppAutoComplete from "src/components/base/AppAutoComplete";
import AppAvatar from "src/components/base/AppAvatar";
import AppCheckbox from "src/components/base/AppCheckbox";
import AppColorPicker from "src/components/base/AppColorPicker";
import AppForm, { AppFormItem } from "src/components/base/AppForm";
import AppInput, { AppInputTextArea } from "src/components/base/AppInput";
import AppInputCurrency from "src/components/base/AppInputCurrency";
import AppSelect from "src/components/base/AppSelect";
import AppSpace from "src/components/base/AppSpace";
import AppTooltip from "src/components/base/AppTooltip";
import { AppUploadImageDragger } from "src/components/base/AppUpload";
import StarCheckbox from "src/components/base/StarCheckbox";
import QuestionMarkOutlined from "src/components/icons/QuestionMarkOutlined";
import UserFilled from "src/components/icons/UserFilled";
import useLocation from "src/hooks/useLocation";
import usePartyId from "src/hooks/usePartyId";
import tw, { styled } from "twin.macro";

interface ServiceFormProps {
  service?: Service;
  form?: FormInstance;
  onFinish?: (service: Service) => void;
  onValuesChange?: (service: Service) => void;
  onValidChange?: (valid: boolean) => void;
}

const ServiceNameHints = ["Medical Pedicure", "Sns Nails"].map((name) => ({
  value: name,
  label: name,
}));

const hourOptions: DefaultOptionType[] = [0, 1, 2, 3].map((hour) => ({
  value: hour,
  label: `${hour.toString()}h`,
}));

const minuteOptions: DefaultOptionType[] = [0, 15, 30, 45].map((minute) => ({
  value: minute,
  label: `${minute.toString()}min`,
}));

const priceTypeOptions = Object.values(ServicePriceType).map((value) => ({
  value,
  label: upperFirst(value),
}));

const ServiceForm = ({
  service,
  form: defaultForm,
  onFinish,
  onValuesChange,
  onValidChange,
}: ServiceFormProps) => {
  const t = useTranslations();
  const [form] = AppForm.useForm<Service>(defaultForm);
  const partyId = usePartyId();

  // Handle fetch category options
  const { currentLocation } = useLocation();
  const { data: categoriesResponse, isLoading } = useQuery({
    queryKey: ["categories", partyId, currentLocation?.id],
    enabled: !!partyId && !!currentLocation?.id,
    queryFn: () => {
      return ProductCategoryRepository.get({
        partyId,
        locationId: currentLocation?.id,
        includeProducts: false,
      }).then((res) => res.json());
    },
  });

  const categoryOptions = useMemo(() => {
    const options = categoriesResponse?.data
      ? categoriesResponse.data.map((cate) => ({
          value: cate.id,
          label: cate.name,
        }))
      : [];
    options.unshift({
      value: process.env.NEXT_PUBLIC_NOT_CATEGORIZED_ID ?? "",
      label: "Not Categories",
    });
    return options;
  }, [categoriesResponse]);

  // Handle fetch staff options
  const enableFetchStaff = !service?.allStaffs;
  const {
    staffs,
    queryState: { isLoading: staffLoading },
  } = useFetchStaffs({
    enabled: !service?.allStaffs,
  });

  const staffOptions = useMemo(
    () =>
      (service?.allStaffs ?? staffs).map((staff) => ({
        value: staff.id,
        label: staff.name,
      })),
    [staffs, service?.allStaffs]
  );

  // Handle form changes
  function checkFormValid() {
    const {
      name,
      category,
      minutes,
      hours,
      price,
      staffs,
      popular,
      description,
      media,
    } = form.getFieldsValue();

    onValidChange?.(
      (staffOptions.length > 0 ? !!staffs?.length : true) &&
        !!name &&
        !!category &&
        !!(minutes || hours) &&
        !!price &&
        (popular ? !!description : true) &&
        !!media?.length
    );
  }

  function handleFormValuesChange(_: any, values: Service) {
    onValuesChange?.(values);
    checkFormValid();
  }

  return (
    <AppForm
      form={form}
      initialValues={service}
      layout="vertical"
      onFinish={onFinish}
      onValuesChange={handleFormValuesChange}
    >
      <AppFormItem name="id" hidden />
      <AppFormItem name="status" initialValue="ACTIVE" hidden />
      <AppFormItem name="priceUnit" hidden />
      <AppFormItem name="partyId" initialValue={partyId} hidden />
      <AppFormItem
        name="locationId"
        initialValue={currentLocation?.id}
        hidden
      />
      <AppFormItem name="categoryName" hidden />
      <div className="grid grid-cols-1 sm:grid-cols-2 pb-6 border-b border-neutral-400">
        <div className="pb-8 sm:pb-0 sm:pr-8 border-b sm:border-b-0 sm:border-r border-neutral-400">
          {/* Service Details */}
          <div className="mb-6">
            <SectionTitle>Service Details</SectionTitle>

            <AppFormItem
              label={t("services.fields.name.title")}
              className="!pr-7 !mb-0"
            >
              <AppFormItem name="name" rules={[{ required: true }]}>
                <AppAutoComplete
                  options={ServiceNameHints}
                  filterOption={(inputValue, option) =>
                    String(option?.value)
                      ?.toUpperCase?.()
                      ?.indexOf(inputValue.toUpperCase()) !== -1
                  }
                  maxLength={50}
                >
                  <AppInput
                    placeholder={t("services.fields.name.placeholder")}
                    className="text-base font-bold placeholder:font-normal"
                    showCount
                  />
                </AppAutoComplete>
              </AppFormItem>
              <AppTooltip title={t("services.fields.name.help")}>
                <QuestionMarkOutlined className="!text-neutral-300 text-lg absolute top-4 -right-7 cursor-pointer" />
              </AppTooltip>
            </AppFormItem>

            <AppSpace className="mb-4">
              <AppFormItem name="popular" noStyle>
                <StarCheckbox label={t("services.fields.popular.title")} />
              </AppFormItem>
              <AppTooltip title={t("services.fields.popular.help")}>
                <QuestionMarkOutlined className="!text-neutral-300 text-lg cursor-pointer" />
              </AppTooltip>
            </AppSpace>

            <AppFormItem
              label={t("services.fields.category")}
              name="category"
              initialValue={process.env.NEXT_PUBLIC_NOT_CATEGORIZED_ID}
            >
              <AppSelect
                options={categoryOptions}
                notFoundContent={
                  <div className="py-2 px-3 block text-sm text-center">
                    <span>No result found</span>
                    <br />
                    <span className="text-neutral-300">
                      Check your spelling and try again.
                    </span>
                  </div>
                }
                loading={isLoading}
                optionFilterProp="label"
                showSearch
                allowClear
              ></AppSelect>
            </AppFormItem>
          </div>

          {/* Duration and Pricing */}
          <div className="mb-6">
            <SectionTitle>
              {t("services.fields.duration_price.title")}
            </SectionTitle>
            <div className="p-4 pb-1 bg-neutral-500">
              <div className="grid grid-cols-2 gap-2">
                <AppFormItem
                  label={t("services.fields.duration_price.hour")}
                  name="hours"
                  initialValue={0}
                  rules={[
                    (form) => ({
                      required: true,
                      type: "number",
                      min: form.getFieldValue("minutes") === 0 ? 1 : 0,
                    }),
                  ]}
                  dependencies={["minutes"]}
                >
                  <AppSelect options={hourOptions} />
                </AppFormItem>
                <AppFormItem
                  label={t("services.fields.duration_price.minute")}
                  name="minutes"
                  initialValue={0}
                  rules={[
                    (form) => ({
                      required: true,
                      type: "number",
                      min: form.getFieldValue("hours") === 0 ? 1 : 0,
                    }),
                  ]}
                  dependencies={["hours"]}
                >
                  <AppSelect options={minuteOptions} />
                </AppFormItem>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <AppFormItem
                  label={t("services.fields.duration_price.price_type")}
                  name="priceType"
                  initialValue={ServicePriceType.Fixed}
                  rules={[{ required: true }]}
                >
                  <AppSelect options={priceTypeOptions} />
                </AppFormItem>
                <AppFormItem
                  label={t("services.fields.duration_price.price")}
                  name="price"
                  rules={[{ required: true }]}
                >
                  <AppInputCurrency className="font-bold placeholder:font-normal" />
                </AppFormItem>
              </div>
            </div>
          </div>

          {/* Service color */}
          <div className="flex justify-between items-center gap-6">
            <SectionTitle>{t("services.fields.colour.title")}</SectionTitle>
            <div className="flex items-center gap-2">
              <AppFormItem name="color" noStyle>
                <AppColorPicker />
              </AppFormItem>
              <AppTooltip title={t("services.fields.colour.help")}>
                <QuestionMarkOutlined className="!text-neutral-300 text-lg cursor-pointer" />
              </AppTooltip>
            </div>
          </div>
        </div>

        <div className="pt-8 sm:pt-0 sm:pl-8">
          {/* Section media */}
          <div className="mb-4">
            <SectionTitle>{t("services.fields.media")}</SectionTitle>

            <AppFormItem
              name="media"
              valuePropName="images"
              rules={[
                { required: true },
                {
                  type: "array",
                  len: 1,
                },
              ]}
            >
              <AppUploadImageDragger showUploadList={false} maxCount={1} />
            </AppFormItem>
          </div>

          {/* Section description */}
          <AppFormItem noStyle shouldUpdate>
            {(form) =>
              form.getFieldValue("popular") ? (
                <div>
                  <SectionTitle>
                    {t("services.fields.description.title")}
                  </SectionTitle>
                  <AppFormItem
                    name="description"
                    extra={
                      <span className="text-xs text-neutral-300 block mt-2">
                        {t("services.fields.description.help")}
                      </span>
                    }
                    rules={[{ required: true }]}
                    dependencies={["popular"]}
                    preserve
                  >
                    <AppInputTextArea
                      placeholder={t("services.fields.description.placeholder")}
                    />
                  </AppFormItem>
                </div>
              ) : null
            }
          </AppFormItem>
        </div>
      </div>
      {/* Staff */}
      <div className="pt-6">
        <SectionTitle>{t("services.fields.staff.title")}</SectionTitle>
        {staffLoading && enableFetchStaff ? (
          <div className="mt-4">Loading staffs...</div>
        ) : (
          <AppFormItem
            name="staffs"
            rules={[
              () => ({
                required: staffOptions.length > 0,
                message: t("services.fields.staff.message"),
              }),
              { type: "array", min: staffOptions.length > 0 ? 1 : 0 },
            ]}
            initialValue={staffOptions.map(({ value }) => value)}
          >
            {staffOptions.length > 0 ? (
              <AppCheckbox.Group
                options={staffOptions}
                checkAllLabel={(value, options) => (
                  <span className="font-bold text-base">
                    {value?.length === options.length
                      ? `Deselect all (${value.length})`
                      : `Select all`}
                  </span>
                )}
                className="flex-col w-full"
              >
                {(checkAllNode, options) => {
                  return (
                    <>
                      <div className="py-4 border-b border-b-neutral-400">
                        {checkAllNode}
                      </div>
                      {options.map((option) => {
                        return (
                          <AppCheckbox
                            disabled={option.disabled}
                            key={String(option.value)}
                            value={option.value}
                            skipGroup={false}
                            className="!flex items-center !py-4 border-b border-b-neutral-400 last:border-b-0 !leading-none"
                          >
                            <div className="flex items-center gap-2">
                              <AppAvatar
                                icon={
                                  <UserFilled className="!text-neutral-300" />
                                }
                                className="!bg-neutral-400"
                              />
                              {option.label}
                            </div>
                          </AppCheckbox>
                        );
                      })}
                    </>
                  );
                }}
              </AppCheckbox.Group>
            ) : (
              <div className="flex items-center gap-2 !py-4 leading-none">
                <AppAvatar
                  icon={<UserFilled className="!text-neutral-300" />}
                  className="!bg-neutral-400"
                />
                Anyone
              </div>
            )}
          </AppFormItem>
        )}
      </div>
    </AppForm>
  );
};

export default ServiceForm;

const SectionTitle = styled.h3(() => tw`font-bold text-lg mb-2`);
