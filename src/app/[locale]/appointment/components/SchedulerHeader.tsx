"use client";

import { DownOutlined } from "@ant-design/icons";
import type { DatePickerProps } from "antd";
import { Col, Row } from "antd";
import classNames from "classnames";
import dayjs, { Dayjs } from "dayjs";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import AppointmentStatistic from "src/app/[locale]/appointment/components/AppointmentStatistic";
import DatePickerInput from "src/components/Scheduler/DatePickerInput";
import AppButton from "src/components/base/AppButton";
import AppDatePicker from "src/components/base/AppDatePicker";
import AppSelect from "src/components/base/AppSelect";
import { DatePickerOptions } from "src/constants/scheduler";
import useScheduler from "src/hooks/useScheduler";
import { useWindowSize } from "src/hooks/useWindowSize";
import { AppointmentStatus, PickerType } from "src/models/Scheduler";
import { createDuration } from "src/utilities/dateTime";

const SchedulerHeader = () => {
  const t = useTranslations();
  const { width } = useWindowSize();
  const lg = width >= 992;
  const sm = width >= 576;
  const {
    type,
    selectedDate,
    startHour,
    endHour,
    changePickerType,
    changeSelectedDate,
    appointments,
  } = useScheduler();
  const [openDatePicker, setOpenDatePicker] = useState(false);

  const handleTypeChange = (value: PickerType) => {
    changePickerType(value);
  };

  const handleDateChange: DatePickerProps["onChange"] = (date) => {
    date && changeSelectedDate(date as Dayjs, true);
  };

  const handleTodayButton = () => changeSelectedDate(dayjs(), true);

  // Appointment statistic
  const total = useMemo(() => {
    return appointments.filter(
      ({ status, type }) =>
        [
          AppointmentStatus.BOOKED,
          AppointmentStatus.NO_SHOW,
          AppointmentStatus.CHECK_IN,
          AppointmentStatus.PAID,
        ].includes(status) && type === "APPOINTMENT"
    ).length;
  }, [appointments]);

  const served = useMemo(() => {
    return appointments.filter(({ status }) =>
      [AppointmentStatus.CHECK_IN, AppointmentStatus.PAID].includes(status)
    ).length;
  }, [appointments]);
  return (
    <>
      <Row
        wrap={false}
        className="flex-grow items-center justify-between sm:px-4 py-3 bg-white static"
      >
        <Col className="static flex min-w-[calc(100%/3)]">
          <AppSelect
            value={type}
            onChange={handleTypeChange}
            options={DatePickerOptions}
            style={{ width: lg ? 200 : 100 }}
            size="small"
          />
          {!dayjs().isSame(selectedDate, type) && (
            <AppButton
              onClick={handleTodayButton}
              size="lg"
              className={classNames(
                "!text-base !bg-white uppercase bottom-8 left-1/2",
                sm
                  ? "!static z-auto translate-x-0 ml-2"
                  : "!fixed z-10 -translate-x-1/2"
              )}
            >
              {t("scheduler.current")}
            </AppButton>
          )}
        </Col>
        <Col className="text-center relative px-2 min-w-[calc(100%/3)] custom-datepicker">
          <AppDatePicker
            picker={type}
            showToday={false}
            getPopupContainer={(trigger) => trigger.parentElement!}
            onChange={handleDateChange}
            suffixIcon={undefined}
            allowClear={false}
            bordered={false}
            value={selectedDate}
            inputRender={() => (
              <div
                className="cursor-pointer flex"
                onClick={() => setOpenDatePicker((prevState) => !prevState)}
              >
                <DatePickerInput type={type} value={selectedDate} />
                <DownOutlined className="ml-2 text-primary-green-200" />
              </div>
            )}
            open={openDatePicker}
            onOpenChange={(open) => setOpenDatePicker(open)}
            className="p-0"
            popupStyle={{
              opacity: openDatePicker ? 1 : 0,
            }}
          />
          {type === PickerType.DATE && (
            <>
              {(startHour || startHour === 0) && endHour ? (
                <div className="text-neutral-300 text-xs">
                  {createDuration(startHour, "h").format("HH:mm")} -{" "}
                  {createDuration(endHour, "h").format("HH:mm")}
                </div>
              ) : (
                <div className="text-neutral-300 text-xs">
                  {t("scheduler.closed")}
                </div>
              )}
            </>
          )}
        </Col>
        <Col className="flex-grow flex justify-end">
          <AppointmentStatistic total={total} served={served} />
        </Col>
      </Row>
    </>
  );
};

export default SchedulerHeader;
