"use client";

import { LeftOutlined, PlusOutlined } from "@ant-design/icons";
import { Grid } from "antd";
import { DefaultOptionType } from "antd/lib/select";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useMergedState } from "rc-util";
import { useEffect, useMemo } from "react";
import { StaffWorkingHour } from "src/app/[locale]/staffs/models/Staff";
import AppButton from "src/components/base/AppButton";
import AppEmpty from "src/components/base/AppEmpty";
import AppForm, { AppFormItem, AppFormList } from "src/components/base/AppForm";
import AppModal from "src/components/base/AppModal";
import AppSelect from "src/components/base/AppSelect";
import AppSwitch from "src/components/base/AppSwitch";
import Clock from "src/components/icons/Clock";
import ClockNotAllowed from "src/components/icons/ClockNotAllowed";
import ClockSlide from "src/components/icons/ClockSlide";
import Trash from "src/components/icons/Trash";
import { useToggle } from "src/hooks/useToggle";
import { formatDuration } from "src/utilities/dateTime";
import { twMerge } from "tailwind-merge";
import tw, { styled } from "twin.macro";

const hourOptions = (() => {
  let time = dayjs().startOf("day");
  const endTime = dayjs().set("hours", 23).set("minute", 45);
  const times: DefaultOptionType[] = [];

  while (time.isBefore(endTime)) {
    times.push({
      value: time.format("HH:mm"),
      label: time.format("HH:mm"),
    });
    time = time.add(15, "minute");
  }

  return times;
})();

const filterHours = (start?: string, end?: string) => {
  return hourOptions.map((hour) => {
    const hourParts = (hour.value as string).split(":");
    const dayjsHour = dayjs()
      .set("hour", Number(hourParts[0]))
      .set("minute", Number(hourParts[1]));

    let startBool = true;
    let endBool = true;

    if (start) {
      const startParts = (start as string).split(":");
      const startDayjs = dayjs()
        .set("hour", Number(startParts[0]))
        .set("minute", Number(startParts[1]));

      startBool = startDayjs.isBefore(dayjsHour);
    }

    if (end) {
      const endParts = (end as string).split(":");
      const endDayjs = dayjs()
        .set("hour", Number(endParts[0]))
        .set("minute", Number(endParts[1]));

      endBool = dayjsHour.isBefore(endDayjs);
    }

    return {
      ...hour,
      disabled: !(startBool && endBool),
    };
  });
};

const getNearestHour = (start: string) => {
  return hourOptions.find((hour) => {
    const hourParts = (hour.value as string).split(":");
    const dayjsHour = dayjs()
      .set("hour", Number(hourParts[0]))
      .set("minute", Number(hourParts[1]));

    const startParts = (start as string).split(":");
    const startDayjs = dayjs()
      .set("hour", Number(startParts[0]))
      .set("minute", Number(startParts[1]));

    return dayjsHour > startDayjs;
  })?.value;
};

const getHourDuration = (start: string, end: string) => {
  const startParts = (start as string).split(":");
  const startDayjs = dayjs()
    .set("hour", Number(startParts[0]))
    .set("minute", Number(startParts[1]));

  const endParts = (end as string).split(":");
  const endDayjs = dayjs()
    .set("hour", Number(endParts[0]))
    .set("minute", Number(endParts[1]));

  return formatDuration(endDayjs.diff(startDayjs, "minutes"), false);
};

const getDefaultBreak = (start: string, end: string) => {
  let breakStart = dayjs().set("hours", 13).set("minute", 0);
  let breakEnd = dayjs().set("hours", 13).set("minute", 30);

  const startParts = (start as string).split(":");
  const startDayjs = dayjs()
    .set("hour", Number(startParts[0]))
    .set("minute", Number(startParts[1]));

  const endParts = (end as string).split(":");
  const endDayjs = dayjs()
    .set("hour", Number(endParts[0]))
    .set("minute", Number(endParts[1]));

  if (breakStart.isBefore(startDayjs) || breakStart.isAfter(endDayjs)) {
    breakStart = startDayjs.add(15, "minute");
    breakEnd = startDayjs.add(30, "minute");
  }
  if (breakEnd.isBefore(startDayjs) || breakEnd.isAfter(endDayjs)) {
    breakEnd = startDayjs.add(30, "minute");
  }

  return {
    start: breakStart.format("HH:mm"),
    end:
      breakEnd.isAfter(breakStart) || breakEnd.isSame(breakStart)
        ? breakEnd.format("HH:mm")
        : breakStart.isSame(endDayjs)
        ? endDayjs.format("HH:mm")
        : breakStart.add(15, "minute").format("HH:mm"),
  };
};

const defaultWorkingHours: StaffWorkingHour[] = Array(7)
  .fill(0)
  .map((_, index) => {
    return {
      enabled: true,
      day: index + 2,
      start: "10:00",
      end: "19:00",
    };
  });

interface WorkingHourSelectProps {
  value?: StaffWorkingHour[];
  onChange?: (value: StaffWorkingHour[]) => void;
  className?: string;
  spacingSize?: "sm" | "lg";
}

const WorkingHourSelect = ({
  value,
  onChange,
  className,
  spacingSize = "lg",
}: WorkingHourSelectProps) => {
  const t = useTranslations();

  // Handle value
  const [mergedValue, setMergedValue] = useMergedState<
    StaffWorkingHour[] | undefined
  >(() => value, { value });

  // Handle select service modal open
  const {
    state: selectServiceModalOpened,
    on: openSelectServiceModal,
    off: closeSelectServiceModal,
  } = useToggle();

  return (
    <div className={className}>
      {!mergedValue?.length ? (
        <AppEmpty
          imageStyle={{ height: "auto" }}
          image={<ClockSlide className="text-5xl !text-neutral-400" />}
          description={
            <span className="text-neutral-200 text-sm inline-block max-w-80 mt-2">
              {t("staff.no_working_hour_set")}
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
            {t("staff.select_time")}
          </AppButton>
        </AppEmpty>
      ) : (
        <>
          <div className="px-4">
            {mergedValue?.map((workingHour) => {
              return (
                <div
                  key={workingHour.day}
                  className="flex items-center gap-3 sm:gap-5 py-4 border-b border-b-neutral-400"
                >
                  <span
                    className={twMerge(
                      "font-bold text-base inline-block w-22",
                      spacingSize === "lg" ? "sm:w-[8.5rem]" : "sm:w-[8.1rem]"
                    )}
                  >
                    {dayjs()
                      .day(workingHour.day - 1 < 7 ? workingHour.day - 1 : 0)
                      .format("dddd")}
                  </span>
                  <span className="flex-1">
                    {workingHour.start} - {workingHour.end}
                  </span>
                  {workingHour.breaks?.[0] && (
                    <span className="text-sm text-neutral-300 inline-flex items-center">
                      <ClockNotAllowed className="m-1 text-base" />
                      {workingHour.breaks[0].start} -{" "}
                      {workingHour.breaks[0].end}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="text-center mt-14">
            <AppButton
              type="primary"
              fill="outlined"
              size="lg"
              onClick={openSelectServiceModal}
              className="!text-base !font-bold !px-9"
            >
              {t("staff.edit_time")}
            </AppButton>
          </div>
        </>
      )}

      <SelectWorkingHourModal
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

export default WorkingHourSelect;

interface SelectWorkingHourModalProps {
  value?: StaffWorkingHour[];
  open?: boolean;
  onCancel?: () => void;
  onChange?: (value: StaffWorkingHour[]) => void;
}

const SelectWorkingHourModal = ({
  value,
  open,
  onCancel,
  onChange,
}: SelectWorkingHourModalProps) => {
  const t = useTranslations();
  const { xl } = Grid.useBreakpoint();

  // Handle value
  const [form] = AppForm.useForm<{ workingHours: StaffWorkingHour[] }>();
  const formWorkingHoursValue = AppForm.useWatch(["workingHours"], form) ?? [];

  const enabledWorkingHours = useMemo(() => {
    return formWorkingHoursValue.filter((workingHour) => workingHour.enabled);
  }, [formWorkingHoursValue]);

  const formValues = useMemo(() => {
    return {
      workingHours: defaultWorkingHours.map((workingHour) => {
        const inputWorkingHour = (value ?? []).find(
          (workingHourValue) => workingHourValue.day === workingHour.day
        );

        return {
          ...workingHour,
          ...inputWorkingHour,
          enabled: value ? !!inputWorkingHour : true,
        };
      }),
    };
  }, [value]);

  const handleStartWorkingHourChange = (index: number, value: string) => {
    const endHour = form.getFieldValue(["workingHours", index, "end"]);
    const endHourDayjs = endHour
      ? dayjs()
          .set("hour", Number(endHour.split(":")[0]))
          .set("minute", Number(endHour.split(":")[1]))
      : undefined;

    const startHourDayjs = dayjs()
      .set("hour", Number(value.split(":")[0]))
      .set("minute", Number(value.split(":")[1]));

    if (!endHourDayjs || endHourDayjs <= startHourDayjs) {
      form.setFieldValue(["workingHours", index, "end"], getNearestHour(value));
    }
  };

  const handleStartWorkingHourBreakChange = (
    hourIndex: number,
    breakIndex: number,
    value: string
  ) => {
    const endHour = form.getFieldValue([
      "workingHours",
      hourIndex,
      "breaks",
      breakIndex,
      "end",
    ]);
    const endHourDayjs = endHour
      ? dayjs()
          .set("hour", Number(endHour.split(":")[0]))
          .set("minute", Number(endHour.split(":")[1]))
      : undefined;

    const startHourDayjs = dayjs()
      .set("hour", Number(value.split(":")[0]))
      .set("minute", Number(value.split(":")[1]));

    if (!endHourDayjs || endHourDayjs <= startHourDayjs) {
      form.setFieldValue(
        ["workingHours", hourIndex, "breaks", breakIndex, "end"],
        getNearestHour(value)
      );
    }
  };

  useEffect(() => {
    form.setFieldsValue(formValues);
  }, [formValues]);

  return (
    <AppModal
      title={
        <div className="flex items-center gap-5 -mx-2 sm:mx-0">
          <LeftOutlined
            className="text-2xl cursor-pointer xl:hidden"
            onClick={onCancel}
          />
          {t("staff.working_hours")}
        </div>
      }
      open={open}
      onCancel={onCancel}
      footer={null}
      width={700}
      mobileStyle="fullscreen"
      closable={xl}
      centered
    >
      <AppForm form={form} initialValues={{ ...formValues }} className="mt-6">
        <AppFormList name="workingHours">
          {() => {
            return (
              <>
                {formValues.workingHours.map((workingHour, index) => {
                  return (
                    <div
                      key={workingHour.day}
                      className={twMerge(
                        "py-4 sm:py-2",
                        "border-b border-b-neutral-400 last:border-b-0"
                      )}
                    >
                      <div
                        className={twMerge(
                          "flex flex-wrap gap-2 sm:gap-7 items-center justify-between relative"
                        )}
                      >
                        <div className="flex items-center gap-4 w-full sm:w-40">
                          <AppFormItem
                            name={[index, "enabled"]}
                            className="!mb-0"
                            valuePropName="checked"
                          >
                            <StyledSwitch
                              size="default"
                              className="bg-black bg-opacity-25"
                            />
                          </AppFormItem>
                          <span className="font-bold text-base">
                            {dayjs()
                              .day(
                                workingHour.day - 1 < 7
                                  ? workingHour.day - 1
                                  : 0
                              )
                              .format("dddd")}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 flex-1">
                          <AppFormItem noStyle shouldUpdate>
                            {(form) => {
                              const disabled = !form.getFieldValue([
                                "workingHours",
                                index,
                                "enabled",
                              ]);
                              return (
                                <AppFormItem
                                  name={[index, "start"]}
                                  className="!mb-0"
                                >
                                  <AppSelect
                                    options={hourOptions}
                                    className="!w-28"
                                    disabled={disabled}
                                    onChange={(value) =>
                                      handleStartWorkingHourChange(index, value)
                                    }
                                    showSearch
                                  />
                                </AppFormItem>
                              );
                            }}
                          </AppFormItem>
                          <AppFormItem noStyle shouldUpdate>
                            {(form) => {
                              const disabled = !form.getFieldValue([
                                "workingHours",
                                index,
                                "enabled",
                              ]);
                              const startHour = form.getFieldValue([
                                "workingHours",
                                index,
                                "start",
                              ]);
                              return (
                                <AppFormItem
                                  name={[index, "end"]}
                                  className="!mb-0"
                                >
                                  <AppSelect
                                    options={
                                      startHour
                                        ? filterHours(startHour)
                                        : hourOptions
                                    }
                                    className="!w-28"
                                    disabled={disabled}
                                    showSearch
                                  />
                                </AppFormItem>
                              );
                            }}
                          </AppFormItem>

                          <span className="text-neutral-300 absolute right-0 top-1 sm:relative sm:right-auto sm:top-auto">
                            <Clock className="text-lg mr-1" />
                            <AppFormItem noStyle shouldUpdate>
                              {(form) => (
                                <span className="text-base">
                                  {getHourDuration(
                                    form.getFieldValue([
                                      "workingHours",
                                      index,
                                      "start",
                                    ]),
                                    form.getFieldValue([
                                      "workingHours",
                                      index,
                                      "end",
                                    ])
                                  )}
                                </span>
                              )}
                            </AppFormItem>
                          </span>
                        </div>

                        <AppFormItem noStyle shouldUpdate>
                          {(form) => {
                            const disabled =
                              !!form.getFieldValue([
                                "workingHours",
                                index,
                                "breaks",
                              ])?.length ||
                              !form.getFieldValue([
                                "workingHours",
                                index,
                                "enabled",
                              ]);

                            const start = form.getFieldValue([
                                "workingHours",
                                index,
                                "start",
                              ]),
                              end = form.getFieldValue([
                                "workingHours",
                                index,
                                "end",
                              ]);

                            return (
                              <button
                                className={twMerge(
                                  "text-primary-green-100 [&:not(:disabled)]:hover:text-primary-green-200",
                                  "text-sm flex items-center cursor-pointer",
                                  disabled && "opacity-50 cursor-not-allowed"
                                )}
                                disabled={disabled}
                                onClick={() =>
                                  form.setFieldValue(
                                    ["workingHours", index, "breaks"],
                                    [getDefaultBreak(start, end)]
                                  )
                                }
                              >
                                <PlusOutlined className="text-base mr-2" />
                                <span>Add Break</span>
                              </button>
                            );
                          }}
                        </AppFormItem>
                      </div>

                      <AppFormList name={[index, "breaks"]}>
                        {(fields, { remove }) =>
                          fields.map((field) => (
                            <div
                              className={twMerge(
                                "flex flex-wrap items-center mt-4 gap-1 sm:gap-7 relative"
                              )}
                              key={field.key}
                            >
                              <div className="w-full sm:w-40 sm:pl-18">
                                Break time
                              </div>
                              <div className="flex items-center gap-2 flex-1">
                                <AppFormItem noStyle shouldUpdate>
                                  {(form) => {
                                    const disabled = !form.getFieldValue([
                                      "workingHours",
                                      index,

                                      "enabled",
                                    ]);
                                    const startHour = form.getFieldValue([
                                      "workingHours",
                                      index,
                                      "start",
                                    ]);
                                    const endHour = form.getFieldValue([
                                      "workingHours",
                                      index,
                                      "end",
                                    ]);
                                    return (
                                      <AppFormItem
                                        name={[field.name, "start"]}
                                        className="!mb-0"
                                      >
                                        <AppSelect
                                          options={filterHours(
                                            startHour,
                                            endHour
                                          )}
                                          onChange={(value) =>
                                            handleStartWorkingHourBreakChange(
                                              index,
                                              0,
                                              value
                                            )
                                          }
                                          className="!w-28"
                                          disabled={disabled}
                                          showSearch
                                        />
                                      </AppFormItem>
                                    );
                                  }}
                                </AppFormItem>
                                <AppFormItem noStyle shouldUpdate>
                                  {(form) => {
                                    const disabled = !form.getFieldValue([
                                      "workingHours",
                                      index,
                                      "enabled",
                                    ]);
                                    const startHour = form.getFieldValue([
                                      "workingHours",
                                      index,
                                      "breaks",
                                      0,
                                      "start",
                                    ]);
                                    const endHour = form.getFieldValue([
                                      "workingHours",
                                      index,
                                      "end",
                                    ]);
                                    return (
                                      <AppFormItem
                                        name={[field.name, "end"]}
                                        className="!mb-0"
                                      >
                                        <AppSelect
                                          options={filterHours(
                                            startHour,
                                            endHour
                                          )}
                                          className="!w-28"
                                          disabled={disabled}
                                          showSearch
                                        />
                                      </AppFormItem>
                                    );
                                  }}
                                </AppFormItem>

                                <span className="text-neutral-300 absolute right-0 top-[2px] sm:relative sm:right-auto sm:top-auto">
                                  <Clock className="text-lg mr-1" />
                                  <AppFormItem noStyle shouldUpdate>
                                    {(form) => (
                                      <span className="text-base">
                                        {getHourDuration(
                                          form.getFieldValue([
                                            "workingHours",
                                            index,
                                            "breaks",
                                            0,
                                            "start",
                                          ]),
                                          form.getFieldValue([
                                            "workingHours",
                                            index,
                                            "breaks",
                                            0,
                                            "end",
                                          ])
                                        )}
                                      </span>
                                    )}
                                  </AppFormItem>
                                </span>
                              </div>
                              <Trash
                                className="cursor-pointer text-danger-100 hover:text-danger-200 text-xl"
                                onClick={() => remove(field.name)}
                              />
                            </div>
                          ))
                        }
                      </AppFormList>
                    </div>
                  );
                })}
              </>
            );
          }}
        </AppFormList>
      </AppForm>
      <div className="-mx-2 -mb-4 sm:mb-0 sm:-mx-6 sm:px-6 mt-8">
        <AppButton
          type="primary"
          size="lg"
          fill="full"
          className="uppercase"
          onClick={() => {
            onCancel?.();
            onChange?.(enabledWorkingHours);
          }}
          block
        >
          {t("actions.ok")}
        </AppButton>
      </div>
    </AppModal>
  );
};

const StyledSwitch = styled(AppSwitch)`
  ${tw`w-14 h-8`}

  &:active {
    .ant-switch-handle {
      &::before {
        inset-inline-end: 0 !important;
      }
    }

    &.ant-switch-checked {
      .ant-switch-handle {
        &::before {
          inset-inline-start: 0 !important;
        }
      }
    }
  }

  .ant-switch-handle {
    ${tw`w-7 h-7 !rounded-full before:rounded-full`}
    transition: all 0.1s ease-out;
  }

  &.ant-switch-checked .ant-switch-handle {
    inset-inline-start: calc(100% - 30px);
  }
`;
