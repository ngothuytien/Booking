import { LeftOutlined, PlusOutlined } from "@ant-design/icons";
import { FormInstance, Grid } from "antd";
import { DefaultOptionType } from "antd/es/select";
import dayjs, { Dayjs } from "dayjs";
import { cloneDeep, groupBy, sortBy, toPairs } from "lodash-es";
import { useTranslations } from "next-intl";
import { useMergedState } from "rc-util";
import { useEffect, useMemo, useState } from "react";
import {
  StaffLeaveBooking,
  StaffLeaveBookingSelectedDate,
} from "src/app/[locale]/staffs/models/Staff";
import AppButton from "src/components/base/AppButton";
import AppCalendarCustom from "src/components/base/AppCalendarCustom";
import AppCheckbox from "src/components/base/AppCheckbox";
import AppCollapse from "src/components/base/AppCollapse";
import AppEmpty from "src/components/base/AppEmpty";
import AppForm, { AppFormItem, AppFormList } from "src/components/base/AppForm";
import AppModal from "src/components/base/AppModal";
import AppSelect from "src/components/base/AppSelect";
import ChevronRight from "src/components/icons/ChevronRight";
import ClockSlide from "src/components/icons/ClockSlide";
import Edit from "src/components/icons/Edit";
import { useToggle } from "src/hooks/useToggle";
import {
  filterHours,
  getEndHourFromStartHour,
  hourOptions,
} from "src/utilities/dateTime";
import styled from "styled-components";
import { twMerge } from "tailwind-merge";
import tw from "twin.macro";
import { v4 } from "uuid";

const BlockLeave = ({ value = [], onChange, className }: any) => {
  const t = useTranslations();
  const [activeTab, setActiveTab] = useState([dayjs().year().toString()]);
  const [mode, setMode] = useState("add");
  const [selectedDate, setSelectedDate] = useState<StaffLeaveBooking>();
  const screens = Grid.useBreakpoint();
  const isMobileScreen = !screens.lg && !screens.md;

  // Handle value
  const [mergedValue, setMergedValue] = useMergedState<string[]>(
    () => value ?? [],
    {
      value,
    }
  );

  // Handle select add new leave modal
  const {
    state: addNewLeaveModalOpened,
    on: openAddNewLeaveModalFn,
    off: closeBlockLeaveModalFn,
  } = useToggle();

  const openBlockLeaveModal = (mode: string, date?: StaffLeaveBooking) => {
    setMode(mode);
    setSelectedDate(date);
    openAddNewLeaveModalFn();
  };

  // group booking leaves by year
  const filteredLeaves = useMemo(() => {
    const currentYear = new Date().getFullYear().toString();
    const groupByYear = groupBy(mergedValue, "year");
    const sortedByYearDesc = sortBy(toPairs(groupByYear), ([year]) => {
      // Sort so that the current year appears first
      if (year === currentYear) {
        return -Infinity; // Ensure current year is first
      }
      // Sort other years in descending order
      return -parseInt(year);
    });

    const orderedData = sortedByYearDesc.map(([key, value]) => ({
      year: key,
      value: sortBy(value, (date: StaffLeaveBooking) =>
        dayjs(date.dayjsFromDate)
      ).reverse(),
    }));

    return orderedData;
  }, [mergedValue]);

  return (
    <div className={className}>
      {(mergedValue.length === 0 || isMobileScreen) && (
        <AppEmpty
          imageStyle={{ height: "auto" }}
          image={<ClockSlide className="text-5xl !text-neutral-400" />}
          description={
            <span className="text-neutral-200 text-sm inline-block max-w-80 mt-2">
              {t("staff.no_block_leave")}
            </span>
          }
          className="mt-8 mb-8"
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
            onClick={() => openBlockLeaveModal("add")}
          >
            {t("staff.add_new_leave")}
          </AppButton>
        </AppEmpty>
      )}

      {filteredLeaves.length > 0 && (
        <>
          <div className="px-3 hidden md:flex">
            <h1 className="flex flex-col font-nunito text-lg font-bold !mb-0">
              Leave History
            </h1>

            <button
              type="button"
              className={twMerge(
                "text-primary-green-100 [&:not(:disabled)]:hover:text-primary-green-200",
                "text-sm flex justify-end items-center cursor-pointer ml-auto"
              )}
              onClick={() => openBlockLeaveModal("add")}
            >
              <PlusOutlined className="text-base mr-2" />
              <span>Add New Leave</span>
            </button>
          </div>

          <hr className="h-px my-4 bg-[#E6E8EB] border-0"></hr>

          <StyledCollapse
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
            {filteredLeaves?.map((leaves: any) => {
              return (
                <AppCollapse.Panel
                  header={
                    <span className="text-[15px] text-neutral-200">
                      {leaves.year}
                    </span>
                  }
                  key={leaves.year}
                >
                  {leaves.value.map((item: any) => {
                    return (
                      <div
                        className="flex items-center gap-3 sm:gap-5 py-4 border-b border-b-neutral-400 cursor-pointer"
                        key={item.fromDate}
                        tabIndex={0}
                        role="button"
                        aria-label={`Edit block leave for ${item.fromDate}`}
                        onClick={() => openBlockLeaveModal("edit", item)}
                      >
                        <span className="font-bold inline-block">
                          {item.displayDate}
                        </span>
                        <span className="ml-auto">
                          {item.isAllDay
                            ? "All day"
                            : `${item.startTime} - ${item.endTime}`}
                        </span>
                        <Edit className="text-base !text-neutral-300 cursor-pointer hover:!text-primary-green-100" />
                      </div>
                    );
                  })}
                </AppCollapse.Panel>
              );
            })}
          </StyledCollapse>
        </>
      )}

      <BlockLeaveModal
        open={addNewLeaveModalOpened}
        mode={mode}
        bookedLeaves={value}
        selectedDate={selectedDate}
        onChange={(newValue) => {
          onChange?.(newValue);
        }}
        onCancel={closeBlockLeaveModalFn}
      />
    </div>
  );
};

export default BlockLeave;

interface SelectBlockLeaveModalProps {
  bookedLeaves?: StaffLeaveBooking[];
  selectedDate?: StaffLeaveBooking;
  open?: boolean;
  mode?: string;
  onCancel?: () => void;
  onChange?: (value: StaffLeaveBooking[]) => void;
}

interface TimeRangeSelectorProps {
  form: FormInstance<any>;
  index: number;
  hOptions: DefaultOptionType[];
  filterHours: Function;
  getEndHourFromStartHour: Function;
}

const TimeRangeSelector = ({
  form,
  index,
  hOptions,
  filterHours,
  getEndHourFromStartHour,
}: TimeRangeSelectorProps) => {
  const isAllDay = form.getFieldValue(["selectedDays", index, "isAllDay"]);
  const starHourOptions = cloneDeep(hOptions);
  starHourOptions.splice(-1);

  const handleStartHourChange = (index: number, value: string) => {
    const endHour = form.getFieldValue(["selectedDays", index, "end"]);
    const newEndHour = getEndHourFromStartHour(value, endHour);
    if (newEndHour) {
      form.setFieldValue(["selectedDays", index, "end"], newEndHour);
    }
  };

  if (isAllDay) return null;

  return (
    <div className="flex items-center gap-2 flex-1">
      <AppFormItem noStyle shouldUpdate>
        {() => {
          return (
            <AppFormItem name={[index, "start"]} className="!mb-0">
              <AppSelect
                options={starHourOptions}
                onChange={(value) => handleStartHourChange(index, value)}
                className="!w-28 s-small"
                showSearch
              />
            </AppFormItem>
          );
        }}
      </AppFormItem>
      <AppFormItem noStyle shouldUpdate>
        {(form) => {
          const startHour = form.getFieldValue([
            "selectedDays",
            index,
            "start",
          ]);
          return (
            <AppFormItem name={[index, "end"]} className="!mb-0">
              <AppSelect
                options={
                  startHour ? filterHours(hOptions, startHour) : hOptions
                }
                className="!w-28 s-small"
                showSearch
              />
            </AppFormItem>
          );
        }}
      </AppFormItem>
    </div>
  );
};

const hOptions = hourOptions();

const BlockLeaveModal = ({
  bookedLeaves = [],
  selectedDate,
  open,
  onCancel,
  onChange,
  mode,
}: SelectBlockLeaveModalProps) => {
  const t = useTranslations();
  const { xl, xs } = Grid.useBreakpoint();
  const [form] = AppForm.useForm<{ selectedDays: any[] }>();
  const [calendarKey, setCalendarKey] = useState(0); // State to force re-render
  const [formValues, setFormValues] = useState<{
    selectedDays: StaffLeaveBookingSelectedDate[];
  }>({
    selectedDays: [],
  });

  const leaveBookedLst: Dayjs[] = useMemo(() => {
    return (
      bookedLeaves?.map((item: StaffLeaveBooking) => item.dayjsFromDate) || []
    );
  }, [bookedLeaves]);

  const handleNewSelectedDates = (dates: Dayjs[]) => {
    const selectedDaysFormValues = form.getFieldValue("selectedDays");
    if (selectedDate) {
      setFormValues({
        selectedDays: [
          {
            ...selectedDaysFormValues[0],
            day: dates[0]?.format("YYYY-MM-DD"),
            date: dates[0],
          },
        ],
      });
    } else {
      // Extract existing dates from formValues
      const existingDates = selectedDaysFormValues.map(
        (date: StaffLeaveBookingSelectedDate) => date
      );

      const updatedDates = dates.map((date) => {
        // Find the matching date in existingDates
        const matchingDate = existingDates.find(
          (existingDate: StaffLeaveBookingSelectedDate) =>
            existingDate?.date?.isSame(date, "day")
        );

        // If a match is found, extract the start and end times
        if (matchingDate) {
          return {
            day: date.format("YYYY-MM-DD"),
            date,
            start: matchingDate.start,
            end: matchingDate.end,
            isAllDay: matchingDate.isAllDay,
          };
        }

        // If no match is found, return the date with default times
        return {
          day: date.format("YYYY-MM-DD"),
          date,
          start: "10:00",
          end: "19:00",
          isAllDay: true,
        };
      });

      // Update formValues with unique new dates
      if (dates?.length > 0) {
        setFormValues({
          selectedDays: [...updatedDates],
        });
      } else {
        setFormValues({ selectedDays: [] });
      }
    }
  };

  const buildSelectedDaysFromSelectedDate = (date: StaffLeaveBooking) => {
    const isAllDay = date.startTime === "00:00" && date.endTime === "23:59";
    return [
      {
        id: date?.id,
        day: date?.dayjsFromDate?.format("YYYY-MM-DD"),
        date: date.dayjsFromDate,
        start: isAllDay ? "10:00" : date.startTime,
        end: isAllDay ? "19:00" : date.endTime,
        isAllDay,
      },
    ];
  };

  useEffect(() => {
    form.setFieldsValue(formValues);
  }, [formValues]);

  useEffect(() => {
    if (selectedDate) {
      const dates = buildSelectedDaysFromSelectedDate(selectedDate);
      setFormValues({
        selectedDays: dates,
      });
    } else {
      setFormValues({ selectedDays: [] });
    }
  }, [selectedDate]);

  const closeBlockLeaveModal = () => {
    // Clear data when modal is closed
    if (selectedDate) {
      const dates = buildSelectedDaysFromSelectedDate(selectedDate);
      setFormValues({
        selectedDays: dates,
      });
    } else {
      setFormValues({ selectedDays: [] });
    }

    setCalendarKey((prevKey) => prevKey + 1);

    onCancel?.();
  };

  const updateBlockLeaves = (isDelete?: boolean) => {
    const values = form.getFieldsValue();
    let updatedDays = [...bookedLeaves];

    values.selectedDays.forEach((item: any) => {
      const index = bookedLeaves.findIndex((day: any) => day.id === item.id);

      if (isDelete) {
        updatedDays = updatedDays.filter((_, i) => i !== index);
      } else {
        if (item.isAllDay) {
          item.start = "00:00";
          item.end = "23:59";
        }
        const fromDate = dayjs(`${item.day} ${item.start}`).unix();
        const toDate = dayjs(`${item.day} ${item.end}`).unix();

        const date: StaffLeaveBooking = {
          id: item.id || v4(),
          fromDate,
          toDate,
          endTime: item.end,
          startTime: item.start,
          year: dayjs.unix(fromDate).year(),
          dayjsFromDate: item.date,
          displayDate: item.date.format("ddd MMM D, YYYY"),
          isAllDay: item.isAllDay,
        };

        if (index !== -1) {
          updatedDays[index] = date;
        } else {
          updatedDays.push(date);
        }
      }
    });

    onChange?.(updatedDays);

    closeBlockLeaveModal();
  };

  return (
    <StyledAppModal
      title={
        <div className="flex items-center gap-5 -mx-2 sm:mx-0 font-bold">
          <LeftOutlined
            className="text-2xl cursor-pointer xl:hidden"
            onClick={closeBlockLeaveModal}
          />
          {selectedDate ? t("staff.edit_leave") : t("staff.add_new_leave")}
        </div>
      }
      open={open}
      onCancel={closeBlockLeaveModal}
      footer={null}
      width={700}
      mobileStyle="fullscreen"
      closable={xl}
      destroyOnClose
      centered
      wrapClassName="relative"
    >
      <div className="modal-content sm:mb-0 sm:mx-0 min-h-[calc(100dvh-9rem)] md:min-h-[auto]">
        {open && (
          <AppCalendarCustom
            calendarKey={calendarKey}
            disabledDates={leaveBookedLst}
            selectedDate={selectedDate?.dayjsFromDate}
            onChange={handleNewSelectedDates}
            multiple={mode === "add"}
          />
        )}

        <hr className="mt-2" />

        <AppForm
          form={form}
          initialValues={{ ...formValues }}
          className="list-date"
        >
          <AppFormList name="selectedDays">
            {() => {
              return (
                <>
                  {formValues.selectedDays === null ||
                  formValues.selectedDays.length === 0 ? (
                    <p className="text-center mt-6">
                      Please select leave day(s)
                    </p>
                  ) : (
                    <>
                      {formValues.selectedDays.map((item, index) => {
                        return (
                          <div
                            key={item.day}
                            className="py-2 border-b border-b-neutral-400 last:border-b-0"
                          >
                            <div className="flex items-center gap-3 sm:gap-5 min-h-[40px]">
                              <span
                                className={twMerge(
                                  "font-bold inline-block min-w-[150px]"
                                )}
                              >
                                {item.date?.format("ddd MMM D, YYYY")}
                              </span>

                              <AppFormItem
                                shouldUpdate
                                className="hidden sm:block !mb-0"
                              >
                                {(form: any) => (
                                  <TimeRangeSelector
                                    form={form}
                                    index={index}
                                    hOptions={hOptions}
                                    filterHours={filterHours}
                                    getEndHourFromStartHour={
                                      getEndHourFromStartHour
                                    }
                                  />
                                )}
                              </AppFormItem>

                              <AppFormItem
                                name={[index, "isAllDay"]}
                                valuePropName="checked"
                                className="ml-auto !mb-0"
                              >
                                <AppCheckbox value={item.isAllDay} skipGroup>
                                  <span> All day</span>
                                </AppCheckbox>
                              </AppFormItem>
                            </div>

                            {xs && (
                              <AppFormItem shouldUpdate noStyle>
                                {(form: any) => (
                                  <TimeRangeSelector
                                    form={form}
                                    index={index}
                                    hOptions={hOptions}
                                    filterHours={filterHours}
                                    getEndHourFromStartHour={
                                      getEndHourFromStartHour
                                    }
                                  />
                                )}
                              </AppFormItem>
                            )}
                          </div>
                        );
                      })}
                    </>
                  )}
                </>
              );
            }}
          </AppFormList>
        </AppForm>
      </div>
      <div
        className={twMerge(
          "grid gap-2 mt-2",
          selectedDate && "grid-cols-2",
          "w-full xs:px-4"
        )}
      >
        {selectedDate && (
          <AppButton.ConfirmDelete
            title={t("staff.delete_leave_modal.title")}
            description={t("staff.delete_leave_modal.description")}
            className="!bg-white [&:not(:disabled)]:hover:!bg-white"
            type="danger"
            fill="outlined"
            htmlType="button"
            onConfirm={() => updateBlockLeaves(true)}
            block
          >
            {t("actions.delete")}
          </AppButton.ConfirmDelete>
        )}

        <AppButton
          htmlType="submit"
          type="primary"
          fill="full"
          size="lg"
          disabled={formValues?.selectedDays?.length === 0}
          block
          onClick={() => updateBlockLeaves()}
        >
          {t("actions.ok")}
        </AppButton>
      </div>
    </StyledAppModal>
  );
};

const StyledCollapse = styled(AppCollapse)`
  .ant-collapse-content-box {
    padding: 0 12px !important;
  }
`;

const StyledAppModal = styled(AppModal)`
  .ant-modal-content {
    padding: 18px;

    .list-date {
      ${tw`max-h-[calc(100dvh - 450px)] md:max-h-[330px] lg:max-h-[230px] 2xl:max-h-[350px] overflow-auto flex-grow`}
      &::-webkit-scrollbar {
        width: 8px;
        background-color: white;
        border-radius: 0.3rem;
      }

      &::-webkit-scrollbar-track {
        background-color: white;
        border-radius: 0.3rem;
      }

      &::-webkit-scrollbar-thumb {
        ${tw`bg-gray`}
        border-radius: 0.3rem;
      }
    }
  }
`;
