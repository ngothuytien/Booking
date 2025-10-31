import { CloseOutlined, PlusOutlined } from "@ant-design/icons";
import { FormInstance } from "antd";
import AppAvatar from "src/components/base/AppAvatar";
import { AppFormItem } from "src/components/base/AppForm";
import AppTypography from "src/components/base/AppTypography";
import UserFilled from "src/components/icons/UserFilled";
import { formatUKPhoneNumber } from "src/utilities/number";

export const CustomerWithActions = ({
  handleOpenClientDrawer,
  form,
}: {
  handleOpenClientDrawer: () => void;
  form: FormInstance;
}) => {
  return (
    <>
      <AppFormItem
        shouldUpdate={(prevValues, curValues) => {
          return prevValues.customer !== curValues.customer;
        }}
      >
        {({ getFieldValue, setFieldValue, validateFields }) => {
          const customer = getFieldValue("customer");

          return customer?.name ? (
            <div className="bg-white rounded-lg shadow-lg">
              <div className="px-5 py-4 w-full flex align-middle items-center gap-3">
                <AppAvatar
                  icon={<UserFilled className="!text-neutral-300" />}
                  className="!bg-neutral-400"
                />
                <div className="flex flex-col">
                  <AppTypography>{customer?.name}</AppTypography>
                  <AppTypography className="text-gray-400">
                    {formatUKPhoneNumber(customer?.phone)}
                  </AppTypography>
                </div>
                <CloseOutlined
                  className="cursor-pointer ml-auto"
                  onClick={() => {
                    setFieldValue("customer", null);
                    validateFields(["customer"]);
                  }}
                />
              </div>
            </div>
          ) : (
            <>
              <div
                className="bg-white border-[1px] border-dotted border-neutral-300 rounded-lg cursor-pointer"
                onClick={handleOpenClientDrawer}
              >
                <div className="px-5 py-4 w-full flex align-middle items-center gap-2">
                  <AppAvatar
                    icon={<UserFilled className="!text-neutral-300" />}
                    className="!bg-neutral-400"
                  />
                  <AppTypography className="text-gray-400 w-1/2">
                    Select a client or leave empty for walk-in
                  </AppTypography>
                  <div className="flex-1 text-right">
                    <PlusOutlined />
                  </div>
                </div>
              </div>
            </>
          );
        }}
      </AppFormItem>
    </>
  );
};
