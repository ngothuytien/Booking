import { CloseOutlined, HeartFilled, PlusOutlined } from "@ant-design/icons";
import { FormInstance } from "antd";
import dayjs from "dayjs";
import AppBadge from "src/components/base/AppBadge";
import { AppFormItem, AppFormList } from "src/components/base/AppForm";
import AppTypography from "src/components/base/AppTypography";
import useScheduler from "src/hooks/useScheduler";
import { formatDuration } from "src/utilities/dateTime";
import { formatCurrency } from "src/utilities/number";

export const ServiceList = ({
  form,
  PAGE_TYPE,
  canEdit,
  handleOpenServiceDrawer,
}: {
  form: FormInstance;
  PAGE_TYPE: string;
  canEdit: boolean;
  handleOpenServiceDrawer: (index?: number) => void;
}) => {
  const { isEditing } = useScheduler();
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
                              className={`flex flex-col flex-1 ${
                                isEditing ? "cursor-pointer" : "cursor-default"
                              }`}
                              onClick={() => {
                                if (isEditing) {
                                  return handleOpenServiceDrawer(index);
                                }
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
                                  {serviceGeneral?.staff ||
                                    serviceDetail?.staff_name ||
                                    "Anyone"}
                                </AppTypography>
                              </div>
                            </div>
                            <div className="mr-3">
                              <AppTypography className="text-base leading-5 font-bold">
                                {formatCurrency(serviceDetail?.price)}
                              </AppTypography>
                            </div>
                            {(PAGE_TYPE !== "VIEW" || canEdit) && (
                              <div>
                                <CloseOutlined
                                  className="cursor-pointer"
                                  onClick={() => {
                                    remove(field.name);
                                    validateFields(["services"]);
                                    // form.resetFields(["services"]);
                                  }}
                                />
                              </div>
                            )}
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
      </div>
      {(PAGE_TYPE !== "VIEW" || canEdit) && (
        <div
          className="flex gap-2 items-center cursor-pointer flex-grow mt-3 group hover:underline"
          onClick={() => handleOpenServiceDrawer()}
        >
          <PlusOutlined className="!text-primary-green-100 group-hover:rotate-[360deg] transition-transform duration-300" />
          <AppTypography className="text-primary-green-100">
            Add Service
          </AppTypography>
        </div>
      )}
    </>
  );
};
