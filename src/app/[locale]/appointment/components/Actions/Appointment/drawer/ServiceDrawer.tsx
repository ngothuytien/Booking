import {
  HeartFilled,
  HeartOutlined,
  LeftOutlined,
  QuestionCircleOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { StaffPicker } from "src/app/[locale]/appointment/components/Actions/common/staffPicker";
import { ReservationTimePicker } from "src/app/[locale]/appointment/components/Actions/common/timePicker";
import { roundToNearestQuarterHour } from "src/app/[locale]/appointment/utilities/time";
import useFetchServicesByCategories from "src/app/[locale]/services/hooks/useFetchServicesByCategories";
import AppButton from "src/components/base/AppButton";
import AppCollapse from "src/components/base/AppCollapse";
import AppDrawer from "src/components/base/AppDrawer";
import AppForm, { AppFormItem } from "src/components/base/AppForm";
import AppInput from "src/components/base/AppInput";
import AppTooltip from "src/components/base/AppTooltip";
import AppTypography from "src/components/base/AppTypography";
import ChevronRight from "src/components/icons/ChevronRight";
import Search from "src/components/icons/Search";
import { CALENDAR_MINUTE_STEP } from "src/constants/scheduler";
import useScheduler from "src/hooks/useScheduler";
import { createDuration, formatDuration } from "src/utilities/dateTime";
import { formatCurrency } from "src/utilities/number";
import { twMerge } from "tailwind-merge";
import tw, { styled } from "twin.macro";

export const ServiceDrawer = ({
  isServiceDrawerOpen,
  serviceIndex,
  closeServiceDrawer,
}: {
  isServiceDrawerOpen: boolean;
  serviceIndex?: number;
  closeServiceDrawer: () => void;
}) => {
  const [form] = AppForm.useForm();
  const { endHour, startHour, selectedDate, draftAppointment } = useScheduler();

  const [selectedService, setSelectedService] = useState<string | undefined>(
    undefined
  );

  const [activeKey, setActiveKey] = useState<Array<string>>([
    "Popular Services",
  ]);

  const [reqByClient, setReqByClient] = useState(false);

  const { servicesByCategories } = useFetchServicesByCategories({
    includeEmptyCategories: false,
  });

  const [serviceSearchValue, setServiceSearchValue] = useState("");
  const deferredSearchValue = useDeferredValue(serviceSearchValue);

  const handleClose = () => {
    closeServiceDrawer();
    setReqByClient(false);
    setSelectedService(undefined);
  };

  const handlePanelChange = (keys: any) => {
    setActiveKey(keys);
  };

  // filter services when searching
  const filteredServices = useMemo(() => {
    const popularServices = "Popular Services";
    const commonCateID = "00000000-0000-0000-0000-000000000001";
    const popularCategoryID = "00000000-0000-0000-0000-000000000002";
    const excludeCommonAndPopularService = servicesByCategories
      .filter(
        (cate) => cate.name !== popularServices && cate.id !== commonCateID
      )
      .map((item) => item.name);

    const filteredCategories = servicesByCategories
      .filter((cate) => cate.id !== commonCateID)
      .map((category) => {
        // If user is not searching or has cleared the search text, include "Common" category
        if (!serviceSearchValue) {
          setActiveKey([popularServices]);
          return category;
        }

        const filteredServices = category.services.filter((service) => {
          const isIncluded = service.name
            .toLowerCase()
            .includes(serviceSearchValue.toLowerCase());
          const isCommonCategory = category.id === popularCategoryID;
          const isPopularCategory = category.id === popularCategoryID;

          return isIncluded && !isCommonCategory && !isPopularCategory;
        });

        setActiveKey(excludeCommonAndPopularService);

        // Only include categories with non-empty services
        if (filteredServices.length > 0) {
          return {
            ...category,
            services: filteredServices,
          };
        }

        return null; // Exclude categories with empty services
      })
      .filter(Boolean); // Remove null entries

    return filteredCategories;
  }, [servicesByCategories, deferredSearchValue]);

  const defaultTime = useMemo(() => {
    if (startHour === undefined || endHour === undefined) {
      return {
        startTime: "",
        endTime: "",
      };
    }

    // Get the current date and time
    const currentDateTime = dayjs();

    // Round startHour to the nearest quarter
    const roundedStartHour = createDuration(startHour || 0, "h").format(
      "HH:mm"
    );

    const roundedEndHour = createDuration(endHour || 0, "h").format("HH:mm");

    // Parse the open and close times
    const openTimeParsed = dayjs(
      currentDateTime.format("YYYY-MM-DD") + " " + roundedStartHour,
      { format: "YYYY-MM-DD HH:mm" }
    );
    const closeTimeParsed = dayjs(
      currentDateTime.format("YYYY-MM-DD") + " " + roundedEndHour,
      { format: "YYYY-MM-DD HH:mm" }
    );

    let startTime, endTime;

    if (currentDateTime.isBefore(openTimeParsed)) {
      // If currentDateTime < openTime
      startTime = openTimeParsed;
      endTime = startTime.add(15, "minutes");
    } else if (closeTimeParsed.diff(currentDateTime, "minutes") >= 15) {
      // If closeTime - currentDateTime >= 15mins
      startTime = roundToNearestQuarterHour(currentDateTime);
      endTime = startTime.add(15, "minutes");
    } else if (
      currentDateTime.isAfter(openTimeParsed) &&
      closeTimeParsed.diff(currentDateTime, "minutes") <= 15
    ) {
      // If currentDateTime > openTime & closeTime - currentDateTime <= 15mins
      startTime = openTimeParsed;
      endTime = startTime.add(15, "minutes");
    } else if (currentDateTime.isAfter(closeTimeParsed)) {
      // If currentDateTime > closeTime
      startTime = openTimeParsed;
      endTime = startTime.add(15, "minutes");
    }

    // Return the start and end times in string format
    return {
      startTime: startTime?.format("HH:mm") || startHour,
      endTime: endTime?.format("HH:mm") || endHour,
    };
  }, [selectedDate, form]);

  useEffect(() => {
    if (draftAppointment && isServiceDrawerOpen) {
      if (draftAppointment?.products?.length && isServiceDrawerOpen) {
        if (serviceIndex !== undefined) {
          const defaultValue = {
            startTime: dayjs(
              draftAppointment?.products[serviceIndex]?.start_time
            )?.format("HH:mm"),
            endTime: dayjs(
              draftAppointment?.products[serviceIndex]?.end_time
            )?.format("HH:mm"),
            staff: draftAppointment?.products[serviceIndex]?.staff_name,
            fullStaff: {
              id: draftAppointment?.products[serviceIndex]?.staff_id,
              name: draftAppointment?.products[serviceIndex]?.staff_name,
            },
            requestedByClient:
              draftAppointment?.products[serviceIndex]?.request_by_client,
            service: {
              ...draftAppointment?.products[serviceIndex],
              duration:
                draftAppointment?.products[serviceIndex]?.duration_in_minutes,
              priceType: draftAppointment?.products[serviceIndex]?.price_type,
              priceUnit: draftAppointment?.products[serviceIndex]?.price_unit,
            },
          };
          setSelectedService(
            draftAppointment?.products[serviceIndex]?.id || ""
          );
          setReqByClient(
            draftAppointment?.products[serviceIndex]?.request_by_client || false
          );
          return form.setFieldsValue(defaultValue);
        }
        const latestEndTime = draftAppointment?.products.reduce(
          (maxEndTime, event) => Math.max(maxEndTime, event.end_time || 0),
          0
        );
        const defaultValue = {
          startTime: dayjs(latestEndTime).format("HH:mm"),
          endTime: dayjs(latestEndTime).add(15, "minute").format("HH:mm"),
          staff: draftAppointment?.products[0]?.staff_name,
          fullStaff: {
            id: draftAppointment?.products[0]?.staff_id,
            name: draftAppointment?.products[0]?.staff_name,
          },
          service: undefined,
        };
        return form.setFieldsValue(defaultValue);
      }
      const defaultValue = {
        startTime: `${dayjs(draftAppointment?.start_time).format("HH")}:${dayjs(
          draftAppointment?.start_time
        ).format("mm")}`,
        endTime: `${dayjs(draftAppointment?.end_time).format("HH")}:${dayjs(
          draftAppointment?.end_time
        ).format("mm")}`,
        staff: draftAppointment?.staff?.name,
        fullStaff: {
          id: draftAppointment?.staff?.id,
          name: draftAppointment?.staff?.name,
        },
      };
      return form.setFieldsValue(defaultValue);
    }
  }, [draftAppointment, isServiceDrawerOpen, serviceIndex]);

  // reset form fields when drawer closed
  // useResetFormOnClose({
  //   form,
  //   open: isServiceDrawerOpen,
  // });

  return (
    <StyledDrawer
      title={
        <div className="flex items-center gap-5">
          <LeftOutlined
            className="text-xl cursor-pointer"
            onClick={handleClose}
          />
          <div className="flex-col grow justify-center items-start">
            <div className="text-lg font-bold leading-7">Add Service</div>
          </div>
        </div>
      }
      open={isServiceDrawerOpen}
      onClose={handleClose}
      closeIcon={null}
      footer={
        <AppFormItem className="!mb-0">
          <AppButton
            className="w-full"
            type="primary"
            disabled={!selectedService}
            onClick={() => {
              if (serviceIndex !== undefined) {
                form.setFieldValue("replaceIndex", serviceIndex);
                form.submit();
                handleClose();
                return;
              }
              form.setFieldValue("replaceIndex", undefined);
              form.submit();
              handleClose();
            }}
          >
            OK
          </AppButton>
        </AppFormItem>
      }
      mask={false}
    >
      <AppForm
        name="serviceForm"
        layout="vertical"
        form={form}
        initialValues={{
          date: selectedDate,
          startTime: defaultTime?.startTime,
          endTime: defaultTime?.endTime,
          staff: undefined,
          reqByClient: false,
        }}
        className="flex flex-col h-full"
        onFieldsChange={(changedFields, allFields) => {
          if (
            changedFields.some(
              (field) => field.name.toString() === "startTime"
            ) &&
            !changedFields.some((field) => field.name.toString() === "endTime")
          ) {
            const startTimeValue = form.getFieldValue("startTime");
            const serviceValue = form.getFieldValue("service");

            form.setFieldValue(
              "endTime",
              dayjs(startTimeValue, "HH:mm")
                .add(serviceValue?.duration || CALENDAR_MINUTE_STEP, "minute")
                .format("HH:mm")
            );
          }
        }}
      >
        <div>
          <AppFormItem name="replaceIndex" hidden />
          <div className="grid grid-cols-2 gap-5">
            <ReservationTimePicker />
          </div>

          <StaffPicker form={form} />

          <div className="flex gap-[6px] items-center  pb-6">
            <AppFormItem
              name="requestedByClient"
              className="!mb-0"
              // initialValue={reqByClient}
            >
              <div
                className={twMerge(
                  `flex items-center justify-center border border-gray-400 rounded-lg w-9 h-9 cursor-pointer`
                )}
                onClick={() => {
                  setReqByClient(!reqByClient);
                  form.setFieldValue("requestedByClient", !reqByClient);
                }}
              >
                {reqByClient ? (
                  <HeartFilled className="!text-red-500 text-xl" />
                ) : (
                  <HeartOutlined className="text-xl" />
                )}
              </div>
            </AppFormItem>

            <AppTypography className="font-bold leading-5">
              Requested by client
            </AppTypography>

            <AppTooltip title="Check if the Staff Member has been assigned based on the Client’s preference to find out whether you can assign the Appointment to someone else">
              <QuestionCircleOutlined className="text-gray-400 text-xl" />
            </AppTooltip>
          </div>

          <AppFormItem label="Service">
            <AppInput
              placeholder="Search"
              prefix={<Search className="text-primary-green-100" />}
              className="bg-neutral-500"
              onChange={(e) => setServiceSearchValue(e?.target?.value)}
              allowClear
              styles={{
                input: { fontSize: "14px" },
                prefix: { fontSize: "20px" },
              }}
            />
          </AppFormItem>
        </div>
        <div className="flex-grow-1 overflow-y-scroll no-scrollbar">
          <AppFormItem name="service">
            <AppCollapse
              expandIconPosition="end"
              // defaultActiveKey={defaultOpenCollapse}
              activeKey={activeKey}
              ghost
              bordered={false}
              expandIcon={({ isActive }) => (
                <ChevronRight
                  color="black"
                  className={twMerge(
                    "transition-all duration-300",
                    isActive ? "-rotate-90" : "rotate-90"
                  )}
                />
              )}
              onChange={handlePanelChange}
            >
              {filteredServices?.map((cate, index) => {
                return (
                  <StyledPanel
                    header={
                      <AppTypography className="font-bold leading-5">
                        {cate?.name}
                      </AppTypography>
                    }
                    key={`${cate?.name}`}
                  >
                    {cate?.services?.map((service) => {
                      const selected = service.id === selectedService;

                      return (
                        <div
                          className={twMerge(
                            "py-3 cursor-pointer hover:bg-primary-green-400 divide-y-2 border-b-[1px] border-neutral-400",
                            selected && "bg-primary-green-400"
                          )}
                          onClick={() => {
                            setSelectedService(service?.id);
                            form.setFieldValue("service", service);
                            const startTimeValue =
                              form.getFieldValue("startTime");

                            form.setFieldValue(
                              "endTime",
                              dayjs(startTimeValue, "HH:mm")
                                .add(service?.duration, "minute")
                                .format("HH:mm")
                            );
                          }}
                          key={service?.id}
                        >
                          <div
                            className={`flex items-center justify-between border-l-4 h-8 round-[1px] `}
                            style={{
                              borderLeftColor: service?.color,
                            }}
                          >
                            <AppTypography className="ml-4 leading-5">
                              {service?.name}
                            </AppTypography>
                            <div className="flex flex-col place-items-end">
                              <span className="text-base leading-5">
                                {formatCurrency(service.price)}
                              </span>
                              <span className="text-sm text-neutral-300">
                                {formatDuration(service.duration)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </StyledPanel>
                );
              })}
            </AppCollapse>
          </AppFormItem>
        </div>
      </AppForm>
    </StyledDrawer>
  );
};

const StyledDrawer = styled(AppDrawer)`
  .ant-drawer-header {
    padding: 0;
    padding-top: 12px !important;
    padding-bottom: 12px !important;
    border-bottom: 0;
  }
  .ant-drawer-body {
    padding: 16px 16px 0;
    &::-webkit-scrollbar {
      ${tw`w-1 h-1`}
    }
    &::-webkit-scrollbar-thumb {
      ${tw`bg-gray`}
    }
  }
  .ant-drawer-footer {
    border-top: none;
    padding-top: 0.75rem;
    padding-bottom: 0.75rem;
  }
`;

const StyledPanel = styled(AppCollapse.Panel)`
  .ant-collapse-header {
    border-bottom: 1px solid #e6e8eb;
  }
  .ant-collapse-content-box {
    padding: 0px !important;
  }
`;
