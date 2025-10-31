import { CloseOutlined, HeartFilled, PlusOutlined } from "@ant-design/icons";
import { FormInstance } from "antd";
import { DefaultOptionType } from "antd/es/select";
import dayjs from "dayjs";
import { useState } from "react";
import useCheckout from "src/app/[locale]/checkout/context/useCheckout";
import AppBadge from "src/components/base/AppBadge";
import AppButton from "src/components/base/AppButton";
import AppForm, { AppFormItem, AppFormList } from "src/components/base/AppForm";
import AppInput from "src/components/base/AppInput";
import AppInputCurrency from "src/components/base/AppInputCurrency";
import AppModal from "src/components/base/AppModal";
import AppSelect from "src/components/base/AppSelect";
import AppTypography from "src/components/base/AppTypography";
import TicketCheckout from "src/components/icons/TicketCheckout";
import { formatDuration } from "src/utilities/dateTime";
import { formatCurrency } from "src/utilities/number";
import { twMerge } from "tailwind-merge";

export const ServiceList = ({
  form,
  handleOpenServiceDrawer,
  setAmountIndex,
  amountIndex,
}: {
  form: FormInstance;
  handleOpenServiceDrawer: (index?: number) => void;
  setAmountIndex: (index?: number | undefined) => void;
  amountIndex: number | undefined;
}) => {
  const [isOpenCustomAmount, setOpenCustomAmount] = useState(false);
  const [amountTypeSelect, setAmountTypeSelect] = useState("+");
  const [addCustomAmountForm] = AppForm.useForm();
  const { checkout } = useCheckout();
  const amountType: DefaultOptionType[] = ["+", "-"].map((type) => ({
    value: type,
    label: `${type}`,
  }));
  const [validForm, isValidForm] = useState(false);

  return (
    <>
      <div>
        <AppFormList name="services">
          {(fields, { remove }) => {
            return (
              <div className="flex flex-col gap-1">
                {fields.map((field, index) => (
                  <div
                    key={field?.key}
                    className={`border border-neutral-400  border-l-[5px] rounded-lg `}
                    style={{
                      borderLeftColor: form.getFieldValue([
                        "services",
                        index,
                        "service",
                      ])?.color,
                    }}
                  >
                    <AppFormItem noStyle shouldUpdate>
                      {({ getFieldValue, validateFields }) => {
                        const serviceGeneral = getFieldValue([
                          "services",
                          index,
                        ]);

                        const startTime = dayjs()
                          .hour(
                            parseInt(serviceGeneral?.startTime?.split(":")[0])
                          )
                          .minute(
                            parseInt(serviceGeneral?.startTime?.split(":")[1])
                          );
                        const endTime = dayjs()
                          .hour(
                            parseInt(serviceGeneral?.endTime?.split(":")[0])
                          )
                          .minute(
                            parseInt(serviceGeneral?.endTime?.split(":")[1])
                          );

                        const durationInMinutues = endTime.diff(
                          startTime,
                          "minutes"
                        );

                        const serviceDetail = getFieldValue([
                          "services",
                          index,
                          "service",
                        ]);

                        return (
                          <div
                            className={`flex flex-row items-center py-3 px-4 `}
                          >
                            <div
                              className={`flex flex-col flex-1 cursor-pointer`}
                              onClick={() => {
                                return handleOpenServiceDrawer(index);
                              }}
                            >
                              <AppTypography className="text-base font-bold leading-5">
                                {serviceDetail?.name}
                              </AppTypography>

                              <div className="flex items-center gap-2">
                                <AppTypography className="text-xs text-gray-400">
                                  {serviceGeneral?.startTime} -{" "}
                                  {serviceGeneral?.endTime}
                                </AppTypography>
                                <AppBadge status="default" />
                                <AppTypography className="text-xs text-gray-400">
                                  {formatDuration(durationInMinutues) ||
                                    formatDuration(serviceDetail?.duration)}
                                </AppTypography>
                              </div>

                              <div className="flex items-center gap-2">
                                {serviceGeneral?.requestedByClient ? (
                                  <HeartFilled className="!text-red-500 text-[10px]" />
                                ) : null}
                                <AppTypography className="text-[13px] text-gray-400 leading-3">
                                  {serviceGeneral?.fullStaff?.name || "Anyone"}
                                </AppTypography>
                              </div>
                            </div>
                            <div className="mr-3">
                              <AppTypography className="text-base leading-5 font-bold">
                                {formatCurrency(serviceDetail?.price)}
                              </AppTypography>
                            </div>
                            <div>
                              <CloseOutlined
                                className="cursor-pointer"
                                onClick={() => {
                                  remove(field.name);
                                  validateFields(["services"]);
                                }}
                              />
                            </div>
                          </div>
                        );
                      }}
                    </AppFormItem>
                  </div>
                ))}
              </div>
            );
          }}
        </AppFormList>
        <AppFormList name="amounts">
          {(fields, { remove }) => {
            return (
              <div className="flex flex-col gap-1 pt-1">
                {fields.map((field, index) => (
                  <div
                    className={`border border-neutral-400  border-l-[5px] border-l-[#4A8854] rounded-lg `}
                    key={index}
                  >
                    <AppFormItem noStyle shouldUpdate>
                      {({ getFieldValue }) => {
                        const amount = getFieldValue(["amounts", index]);

                        return (
                          <div
                            className={`flex flex-row items-center py-3 px-4`}
                          >
                            <div
                              className={`flex flex-col flex-1 cursor-pointer`}
                            >
                              <AppTypography
                                className="text-[13px] text-gray-400 leading-3"
                                onClick={() => {
                                  setAmountIndex(index);
                                  setOpenCustomAmount(true);
                                }}
                              >
                                {amount?.description}
                              </AppTypography>
                            </div>
                            <div className="mr-3">
                              <AppTypography className="text-base leading-5 font-bold">
                                {formatCurrency(amount?.money)}
                              </AppTypography>
                            </div>
                            <div>
                              <CloseOutlined
                                className="cursor-pointer"
                                onClick={() => {
                                  remove(field.name);
                                }}
                              />
                            </div>
                          </div>
                        );
                      }}
                    </AppFormItem>
                  </div>
                ))}
              </div>
            );
          }}
        </AppFormList>
        {(checkout?.products?.length || 0) <= 0 &&
          (checkout?.amounts?.length || 0) <= 0 && (
            <div className="flex justify-center">
              <div className="py-10 text-center w-[65%]">
                <div className="font-bold text-[#011638] text-lg">
                  Cart is empty
                </div>
                <div className="text-[#99A2AF]">
                  Select items that you would like to add to the cart
                </div>
              </div>
            </div>
          )}
      </div>
      <div className="flex pt-3 ">
        <div
          className="flex gap-2 items-center cursor-pointer flex-grow mt-3 mb-4 group hover:underline"
          onClick={() => handleOpenServiceDrawer()}
        >
          <PlusOutlined className="!text-primary-green-100 group-hover:rotate-[360deg] transition-transform duration-300" />
          <AppTypography className="text-primary-green-100">
            Add Service
          </AppTypography>
        </div>
        <div
          className="flex gap-2 items-center cursor-pointer flex-grow mt-3 mb-4 group hover:underline justify-end"
          onClick={() => {
            setAmountIndex(undefined);
            setOpenCustomAmount(true);
          }}
        >
          <TicketCheckout />
          <AppTypography className="text-primary-green-100">
            Custom amount
          </AppTypography>
        </div>
      </div>
      <AppModal
        open={isOpenCustomAmount}
        onCancel={() => setOpenCustomAmount(false)}
        closable={false}
        footer={null}
        centered
        bodyStyle={{ padding: 0 }}
        width={400}
        destroyOnClose
        mobileStyle="bottom"
      >
        <div className="flex flex-col">
          <AppTypography className="text-2xl font-bold leading-8">
            Custom amount
          </AppTypography>
          <AppForm
            layout="vertical"
            form={addCustomAmountForm}
            name="amountForm"
            className="pt-4"
            preserve={false}
            onKeyDown={(evt) => {
              if (evt.key == "Enter" && validForm) {
                addCustomAmountForm.submit();
                setAmountTypeSelect("+");
                setOpenCustomAmount(false);
              }
            }}
          >
            <AppFormItem
              label="Description"
              name="description"
              initialValue={
                amountIndex != undefined
                  ? checkout?.amounts?.[amountIndex]?.description
                  : ""
              }
            >
              <AppInput maxLength={30} placeholder="Enter description" />
            </AppFormItem>
            <AppFormItem label="Add amount">
              <style>{`
                .select-style > div {
                  border: none !important;
                }
                .select-style > div > span {
                  font-weight: bold !important;
                }

                .ant-select-item-option-content {
                  font-weight: bold !important;
                }

                .ant-select-item-option-content::after {
                  display: none;
                }

                .grONBf .ant-input-number-prefix {
                  padding-right: 0px !important;
                }

                .ant-input-number-prefix::after {
                  padding-right: 0px !important;
                  --tw-bg-opacity: 0 !important;
                }

                .grONBf .ant-input-number-prefix + .ant-input-number input {
                  padding-left: 3px !important;
                }
              `}</style>
              <div className="flex border border-[#d9d9d9] rounded-[6px] amount-container-focus hover:border-[#68946d] focus-within:border-[#68946d]">
                <div className="w-[80px] h-[46px]">
                  <AppFormItem
                    name="type"
                    initialValue={
                      amountIndex != undefined
                        ? checkout?.amounts?.[amountIndex]?.type
                        : amountTypeSelect
                    }
                  >
                    <AppSelect
                      options={amountType}
                      onChange={(e) => setAmountTypeSelect(e)}
                      // value={amountTypeSelect}
                      className="select-style"
                    />
                  </AppFormItem>
                </div>
                <div className="border-r border-r-neutral-400 m-auto h-[20px]"></div>
                <div className="w-full h-[46px]">
                  <AppFormItem
                    name="money"
                    initialValue={
                      amountIndex != undefined
                        ? Math.abs(checkout?.amounts?.[amountIndex]?.money || 0)
                        : undefined
                    }
                  >
                    <AppInputCurrency
                      type="number"
                      className="font-bold border-0 hover:border-0 focus:border-0 font-bold"
                      onKeyDown={(evt) =>
                        ["e", "E", "+", "-"].includes(evt.key) &&
                        evt.preventDefault()
                      }
                    />
                  </AppFormItem>
                </div>
              </div>
            </AppFormItem>
            <AppFormItem shouldUpdate>
              {({ getFieldsValue, getFieldsError }) => {
                const { money, description } = getFieldsValue();
                const formIsComplete =
                  money == undefined || money <= 0 || description == "";
                isValidForm(!formIsComplete);
                return (
                  <div className="w-full pt-5 flex">
                    <AppButton
                      type="default"
                      onClick={() => {
                        setOpenCustomAmount(false);
                        setAmountTypeSelect("+");
                      }}
                      className={twMerge(
                        "!h-12 !p-0 flex-1 flex-grow items-center justify-center !bg-white w-3/6 mr-1"
                      )}
                    >
                      Cancel
                    </AppButton>

                    <AppButton
                      type="primary"
                      onClick={() => {
                        addCustomAmountForm.submit();
                        setAmountTypeSelect("+");
                        setOpenCustomAmount(false);
                      }}
                      className={twMerge(
                        "!h-12 !p-0 flex-1 flex-grow items-center justify-center w-3/6 ml-1"
                      )}
                      disabled={formIsComplete}
                    >
                      Add
                    </AppButton>
                  </div>
                );
              }}
            </AppFormItem>
          </AppForm>
        </div>
      </AppModal>
    </>
  );
};
