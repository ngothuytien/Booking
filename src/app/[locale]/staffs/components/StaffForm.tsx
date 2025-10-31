"use client";

import { FormInstance, Grid } from "antd";
import { isValidPhoneNumber } from "libphonenumber-js";
import { useTranslations } from "next-intl";
import { useState } from "react";
import BlockLeave from "src/app/[locale]/staffs/components/BlockLeave";
import ServiceSelect from "src/app/[locale]/staffs/components/ServiceSelect";
import WorkingHourSelect from "src/app/[locale]/staffs/components/WorkingHourSelect";
import { Staff, StaffStatus } from "src/app/[locale]/staffs/models/Staff";
import AppCollapse from "src/components/base/AppCollapse";
import AppForm, { AppFormItem } from "src/components/base/AppForm";
import AppInput from "src/components/base/AppInput";
import AppTabs, { AppTabPane } from "src/components/base/AppTabs";
import ChevronRight from "src/components/icons/ChevronRight";
import useLocation from "src/hooks/useLocation";
import usePartyId from "src/hooks/usePartyId";
import { twMerge } from "tailwind-merge";

interface StaffFormProps {
  className?: string;
  form?: FormInstance<Staff>;
  staff?: Staff;
  onSubmit?: (staff: Staff) => void;
  onValidChange?: (valid: boolean) => void;
}

const StaffForm = ({
  className,
  staff,
  form: inputForm,
  onSubmit,
  onValidChange,
}: StaffFormProps) => {
  const [form] = AppForm.useForm(inputForm);
  const t = useTranslations();
  const { sm } = Grid.useBreakpoint();
  const [activeTab, setActiveTab] = useState([
    "services",
    "working-hours",
    "block-leave",
  ]);
  const { currentLocation } = useLocation();
  const partyId = usePartyId();

  function validateForm() {
    form
      .validateFields({ validateOnly: true })
      .then((formStaff) => {
        const workingHours = formStaff.workingHours ?? staff?.workingHours;
        onValidChange?.(workingHours && workingHours.length > 0 ? true : false);
      })
      .catch((error) => {
        if ("values" in error) {
          const formStaff = error.values;
          const workingHours = formStaff.workingHours ?? staff?.workingHours;

          onValidChange?.(
            workingHours && workingHours.length > 0 ? true : false
          );
        } else {
          onValidChange?.(error ? !error.errorFields.length : false);
        }
      });
  }

  return (
    <AppForm
      form={form}
      initialValues={staff}
      layout="vertical"
      className={twMerge("grid grid-cols-2", className)}
      onFinish={onSubmit}
      onValuesChange={validateForm}
    >
      <AppFormItem name="id" hidden />
      <AppFormItem name="partyId" initialValue={partyId} hidden />
      <AppFormItem
        name="locationId"
        initialValue={currentLocation?.id}
        hidden
      />
      <AppFormItem name="status" initialValue={StaffStatus.Active} hidden />
      <div className="col-span-2 sm:col-span-1 sm:border-r sm:border-r-neutral-400 py-4 px-4 sm:px-8">
        <AppFormItem label={t("staff.fields.name.title")} name="name">
          <AppInput
            placeholder={t("staff.fields.name.placeholder")}
            maxLength={100}
          />
        </AppFormItem>
        <AppFormItem
          label={t("staff.fields.phone_number.title")}
          name="phoneNumber"
          rules={[
            { required: true },
            {
              validator(_, value) {
                if (isValidPhoneNumber(value, "GB")) {
                  return Promise.resolve();
                }

                return Promise.reject();
              },
              message: "Phone number must be UK format.",
            },
          ]}
        >
          <AppInput
            placeholder={t("staff.fields.phone_number.placeholder")}
            maxLength={50}
          />
        </AppFormItem>
        <AppFormItem
          label={t("staff.fields.email.title")}
          name="email"
          rules={[{ required: true, type: "email" }]}
        >
          <AppInput
            placeholder={t("staff.fields.email.placeholder")}
            maxLength={100}
          />
        </AppFormItem>
      </div>
      <div className="col-span-2 sm:col-span-1 sm:px-4">
        {sm ? (
          <AppTabs
            activeKey={activeTab[0]}
            onChange={(key) => setActiveTab([key])}
            animated
            centered
            tabBarGutter={5}
          >
            <AppTabPane
              tab={t("staff.select_service_modal.title")}
              key="services"
            >
              <AppFormItem name="services" preserve>
                <ServiceSelect />
              </AppFormItem>
            </AppTabPane>

            <AppTabPane tab={t("staff.working_hours")} key="working-hours">
              <AppFormItem name="workingHours" preserve>
                <WorkingHourSelect spacingSize="sm" />
              </AppFormItem>
            </AppTabPane>

            <AppTabPane tab={t("staff.block_leave")} key="block-leave">
              <AppFormItem name="leaveBookings" preserve>
                <BlockLeave spacingSize="sm" />
              </AppFormItem>
            </AppTabPane>
          </AppTabs>
        ) : (
          <AppCollapse
            activeKey={activeTab}
            onChange={(key) => setActiveTab(Array.isArray(key) ? key : [key])}
            expandIconPosition="end"
            expandIcon={({ isActive }) => (
              <ChevronRight
                className={twMerge(
                  "transition-all duration-300",
                  isActive ? "rotate-90" : "-rotate-90"
                )}
              />
            )}
            ghost
          >
            <AppCollapse.Panel
              header={
                <span className="font-bold text-base">
                  {t("staff.select_service_modal.title")}
                </span>
              }
              className="border-t border-t-neutral-400"
              key="services"
            >
              <AppFormItem name="services" preserve>
                <ServiceSelect className="-mx-4" />
              </AppFormItem>
            </AppCollapse.Panel>

            <AppCollapse.Panel
              header={
                <span className="font-bold text-base">
                  {t("staff.working_hours")}
                </span>
              }
              className="border-t border-t-neutral-400"
              key="working-hours"
            >
              <AppFormItem name="workingHours" preserve>
                <WorkingHourSelect className="-mx-4" />
              </AppFormItem>
            </AppCollapse.Panel>

            <AppCollapse.Panel
              header={
                <span className="font-bold text-base">
                  {t("staff.block_leave")}
                </span>
              }
              className="border-t border-t-neutral-400"
              key="block-leave"
            >
              <AppFormItem name="leaveBookings" preserve>
                <BlockLeave className="-mx-4" />
              </AppFormItem>
            </AppCollapse.Panel>
          </AppCollapse>
        )}
      </div>
    </AppForm>
  );
};

export default StaffForm;
