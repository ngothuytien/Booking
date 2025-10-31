"use client";

import { FormInstance } from "antd";
import { useTranslations } from "next-intl";
import { LocalClient } from "src/app/[locale]/clients/models/Client";
import ClientRepository from "src/app/[locale]/clients/repositories/ClientRepository";
import AppDatePicker from "src/components/base/AppDatePicker";
import AppForm, { AppFormItem } from "src/components/base/AppForm";
import AppInput, { AppInputTextArea } from "src/components/base/AppInput";
import { PhoneNumberFormItem } from "src/components/base/PhoneNumberFormItem";
import { useDebounceFn } from "src/hooks/useDebounceFn";
import usePartyId from "src/hooks/usePartyId";
import { dateMask } from "src/utilities/input";
import { twMerge } from "tailwind-merge";

interface ClientFormProps {
  className?: string;
  form?: FormInstance<LocalClient>;
  client?: LocalClient;
  onSubmit?: (client: LocalClient) => void;
  onValidChange?: (valid: boolean) => void;
}

const ClientForm = ({
  client,
  form: inputForm,
  className,
  onSubmit,
  onValidChange,
}: ClientFormProps) => {
  const t = useTranslations();
  const partyId = usePartyId();

  const [form] = AppForm.useForm(inputForm);

  const { run: validateForm } = useDebounceFn(
    function validateForm() {
      onValidChange?.(false);
      form
        .validateFields({ validateOnly: true })
        .then(() => {
          onValidChange?.(true);
        })
        .catch((error) => {
          console.log(error);

          onValidChange?.(error ? !error.errorFields.length : false);
        });
    },
    { wait: 100 }
  );

  async function isPhoneNumberExisted(phone: string) {
    if (!partyId) {
      return Promise.resolve();
    }

    const customers = await (
      await ClientRepository.get({
        partyId: partyId,
        phoneNumber: phone,
      })
    ).json();

    if (customers.data && customers.data.length) {
      if (customers.data.length === 1) {
        return customers.data[0].id === client?.id
          ? Promise.resolve()
          : Promise.reject();
      }

      return Promise.reject();
    }

    return Promise.resolve();
  }

  return (
    <AppForm
      form={form}
      initialValues={client}
      layout="vertical"
      className={twMerge("px-8 py-7", className)}
      onFinish={onSubmit}
      onValuesChange={validateForm}
    >
      <AppFormItem name="id" hidden />
      <AppFormItem name="status" hidden />
      <AppFormItem name="reservations" hidden />
      {partyId ? (
        <AppFormItem name="partyId" initialValue={partyId} hidden />
      ) : null}
      <h5 className="text-[17px] font-bold text-neutral-100 mb-3">
        {t("client.general_information")}
      </h5>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <AppFormItem
            label={t("client.fields.name.title")}
            name="fullName"
            rules={[{ required: true }]}
          >
            <AppInput
              placeholder={t("client.fields.name.placeholder")}
              maxLength={100}
            />
          </AppFormItem>

          <AppFormItem
            label={t("client.fields.email.title")}
            name="email"
            rules={[{ type: "email" }]}
          >
            <AppInput
              placeholder={t("staff.fields.email.placeholder")}
              maxLength={100}
            />
          </AppFormItem>
        </div>
        <PhoneNumberFormItem
          label={t("client.fields.phone_number.title")}
          placeholder={t("client.fields.phone_number.placeholder")}
          name="phoneNumber"
          rules={[
            { required: true },
            {
              validator(_, value) {
                return isPhoneNumberExisted(value);
              },
              message: "Phone number is registered by an existing client",
            },
          ]}
        />
      </div>

      <h5 className="text-[17px] font-bold text-neutral-100 mb-3 mt-3">
        {t("client.about_client_optional")}
      </h5>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <AppFormItem label={t("client.fields.birthday.title")} name="birthday">
          <AppDatePicker
            className="h-12 w-full"
            placeholder={t("client.fields.birthday.placeholder")}
            format="DD/MM/YYYY"
            showToday={false}
            inputRender={(props) => {
              return (
                <input
                  {...props}
                  ref={(el) => {
                    if (el) {
                      dateMask(el);
                    }
                  }}
                />
              );
            }}
          />
        </AppFormItem>
      </div>
      <AppFormItem label={t("client.fields.address.title")} name="address">
        <AppInputTextArea
          placeholder={t("client.fields.address.placeholder")}
          className="!resize-none"
        />
      </AppFormItem>
      <AppFormItem label={t("client.fields.note.title")} name="note">
        <AppInputTextArea
          placeholder={t("client.fields.note.placeholder")}
          className="!resize-none"
        />
      </AppFormItem>
    </AppForm>
  );
};

export default ClientForm;
