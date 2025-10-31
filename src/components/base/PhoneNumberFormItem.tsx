import { FormItemProps } from "antd";
import { NamePath } from "antd/es/form/interface";
import { isValidPhoneNumber } from "libphonenumber-js";
import metadata from "libphonenumber-js/metadata.min.json";
import { AppFormItem } from "src/components/base/AppForm";
import { PhoneNumber } from "src/components/base/PhoneNumber";

interface PhoneNumberFormItemProps extends FormItemProps {
  placeholder?: string;
  name: NamePath;
}

metadata.country_calling_codes;

export const PhoneNumberFormItem = ({
  rules,
  placeholder,
  ...props
}: PhoneNumberFormItemProps) => {
  return (
    <AppFormItem
      {...props}
      rules={[
        {
          validator(_, value) {
            console.log(value);

            if (isValidPhoneNumber(value)) {
              return Promise.resolve();
            }

            return Promise.reject();
          },
          message: "Phone number format is invalid.",
        },
        ...(rules ?? []),
      ]}
    >
      <PhoneNumber />
    </AppFormItem>
  );
};
