"use client";

import React from "react";

import CalendarHeader from "antd/lib/calendar/Header";
import enUS from "antd/lib/calendar/locale/en_US";
import useStyle from "antd/lib/calendar/style";
import { ConfigContext } from "antd/lib/config-provider";
import useLocale from "antd/lib/locale/useLocale";
import { PickerPanel as RCPickerPanel } from "antd/node_modules/rc-picker";
import type { PickerPanelProps as RCPickerPanelBaseProps } from "antd/node_modules/rc-picker/es/PickerPanel";
import classNames from "classnames";
import dayjs, { Dayjs } from "dayjs";

import type { CellRenderInfo } from "antd/node_modules/rc-picker/lib/interface";
import useMergedState from "rc-util/lib/hooks/useMergedState";
import generateConfig from "src/utilities/dateGenerateConfig";

type InjectDefaultProps<Props> = Omit<
  Props,
  | "locale"
  | "generateConfig"
  | "prevIcon"
  | "nextIcon"
  | "superPrevIcon"
  | "superNextIcon"
> & {
  locale?: typeof enUS;
  size?: "large" | "default" | "small";
};

// Picker Props
export type PickerPanelBaseProps<Dayjs extends object> = InjectDefaultProps<
  RCPickerPanelBaseProps<Dayjs>
>;

export type PickerProps<Dayjs extends object> = PickerPanelBaseProps<Dayjs>;

export type CalendarMode = "year" | "month";
export type HeaderRender = (config: {
  value: Dayjs;
  pickerValue: Dayjs;
  type: CalendarMode;
  onChange: (date: Dayjs) => void;
  onTypeChange: (type: CalendarMode) => void;
}) => React.ReactNode;

export interface BaseCalendarProps {
  prefixCls?: string;
  className?: string;
  rootClassName?: string;
  style?: React.CSSProperties;
  locale?: typeof enUS;
  validRange?: [Dayjs, Dayjs];
  disabledDate?: (date: Dayjs) => boolean;
  /** @deprecated Please use fullCellRender instead. */
  dateFullCellRender?: (date: Dayjs) => React.ReactNode;
  /** @deprecated Please use cellRender instead. */
  dateCellRender?: (date: Dayjs) => React.ReactNode;
  /** @deprecated Please use fullCellRender instead. */
  monthFullCellRender?: (date: Dayjs | number | string) => React.ReactNode;
  /** @deprecated Please use cellRender instead. */
  monthCellRender?: (date: Dayjs | number | string) => React.ReactNode;
  cellRender?: (
    date: Dayjs | number | string,
    info: CellRenderInfo<Dayjs>
  ) => React.ReactNode;
  fullCellRender?: (
    date: Dayjs | string | number,
    info: CellRenderInfo<Dayjs>
  ) => React.ReactNode;
  headerRender?: HeaderRender;
  value?: Dayjs;
  defaultValue?: Dayjs;
  mode?: CalendarMode;
  fullscreen?: boolean;
  onChange?: (date: Dayjs) => void;
  onPickerValueChange?: (date: Dayjs) => void;
  onPanelChange?: (date: Dayjs, mode: CalendarMode) => void;
  onSelect?: (date: Dayjs) => void;
  pickerValue?: Dayjs;
  defaultPickerValue?: Dayjs;
}

function isSameYear(date1: Dayjs, date2: Dayjs) {
  return (
    date1 &&
    date2 &&
    generateConfig.getYear(date1) === generateConfig.getYear(date2)
  );
}

function isSameMonth(date1: Dayjs, date2: Dayjs) {
  return (
    isSameYear(date1, date2) &&
    generateConfig.getMonth(date1) === generateConfig.getMonth(date2)
  );
}

function isSameDate(date1: Dayjs, date2: Dayjs) {
  return (
    isSameMonth(date1, date2) &&
    generateConfig.getDate(date1) === generateConfig.getDate(date2)
  );
}

const BaseCalendar = (props: BaseCalendarProps) => {
  const {
    prefixCls: customizePrefixCls,
    className,
    rootClassName,
    style,
    defaultPickerValue,
    pickerValue,
    cellRender,
    fullCellRender,
    headerRender,
    value,
    defaultValue,
    disabledDate,
    mode,
    validRange,
    fullscreen = true,
    onChange,
    onPanelChange,
    onSelect,
    onPickerValueChange,
  } = props;
  const { getPrefixCls, direction } = React.useContext(ConfigContext);
  const prefixCls = getPrefixCls("picker", customizePrefixCls);
  const calendarPrefixCls = `${prefixCls}-calendar`;

  const hashId = useStyle(prefixCls)[1];

  const today = generateConfig.getNow();

  // ====================== State =======================

  // Picker value
  const [mergedPickerValue, setMergedPickerValue] = useMergedState(
    () => pickerValue || generateConfig.getNow(),
    {
      defaultValue: [generateConfig.getNow(), dayjs().add(1, "day")] as any,
      value: [generateConfig.getNow(), dayjs().add(1, "day")] as any,
      onChange: onPickerValueChange,
    }
  );

  // Value
  const [mergedValue, setMergedValue] = useMergedState(
    () => value || generateConfig.getNow(),
    {
      defaultValue: [generateConfig.getNow(), dayjs().add(1, "day")] as any,
      value: [generateConfig.getNow(), dayjs().add(1, "day")] as any,
    }
  );

  // Mode
  const [mergedMode, setMergedMode] = useMergedState("month", {
    value: mode,
  });
  const panelMode = React.useMemo<"month" | "date">(
    () => (mergedMode === "year" ? "month" : "date"),
    [mergedMode]
  );

  // Disabled Date
  const mergedDisabledDate = React.useCallback(
    (date: Dayjs) => {
      const notInRange = validRange
        ? generateConfig.isAfter(validRange[0], date) ||
          generateConfig.isAfter(date, validRange[1])
        : false;
      return notInRange || !!disabledDate?.(date);
    },
    [disabledDate, validRange]
  );

  // ====================== Events ======================
  const triggerPanelChange = (date: Dayjs, newMode: CalendarMode) => {
    onPanelChange?.(date, newMode);
  };

  const triggerChange = (date: Dayjs) => {
    setMergedValue(date);

    if (!isSameDate(date, mergedValue)) {
      // Trigger when month panel switch month
      if (
        (panelMode === "date" && !isSameMonth(date, mergedValue)) ||
        (panelMode === "month" && !isSameYear(date, mergedValue))
      ) {
        triggerPanelChange(date, mergedMode);
      }

      onChange?.(date);
    }
  };

  const triggerModeChange = (newMode: CalendarMode) => {
    setMergedMode(newMode);
    triggerPanelChange(mergedValue, newMode);
  };

  const onInternalSelect = (date: Dayjs) => {
    triggerChange(date);

    onSelect?.(date);
  };

  // ====================== Locale ======================
  const getDefaultLocale = () => {
    const { locale } = props;
    const result = {
      ...enUS,
      ...locale,
    };
    result.lang = {
      ...result.lang,
      ...(locale || {}).lang,
    };
    return result;
  };

  // ====================== Render ======================
  const dateRender = React.useCallback(
    (
      date: Dayjs | string | number,
      info: CellRenderInfo<Dayjs>
    ): React.ReactNode => {
      if (fullCellRender) {
        return fullCellRender(date, info);
      }

      return (
        <div
          className={classNames(
            `${prefixCls}-cell-inner`,
            `${calendarPrefixCls}-date`,
            {
              [`${calendarPrefixCls}-date-today`]: isSameDate(
                today,
                dayjs(date)
              ),
            }
          )}
        >
          <div className={`${calendarPrefixCls}-date-value`}>
            {String(generateConfig.getDate(dayjs(date))).padStart(2, "0")}
          </div>
          <div className={`${calendarPrefixCls}-date-content`}>
            {cellRender && cellRender(date, info)}
          </div>
        </div>
      );
    },
    [cellRender, fullCellRender]
  );

  const monthRender = React.useCallback(
    (
      date: Dayjs | number | string,
      info: CellRenderInfo<Dayjs>
    ): React.ReactNode => {
      if (fullCellRender) {
        return fullCellRender(date, info);
      }

      const months =
        info.locale!.shortMonths ||
        generateConfig.locale.getShortMonths!(info.locale!.locale);

      return (
        <div
          className={classNames(
            `${prefixCls}-cell-inner`,
            `${calendarPrefixCls}-date`,
            {
              [`${calendarPrefixCls}-date-today`]: isSameMonth(
                today,
                dayjs(date)
              ),
            }
          )}
        >
          <div className={`${calendarPrefixCls}-date-value`}>
            {months[generateConfig.getMonth(dayjs(date))]}
          </div>
          <div className={`${calendarPrefixCls}-date-content`}>
            {cellRender && cellRender(date, info)}
          </div>
        </div>
      );
    },
    [cellRender, fullCellRender]
  );

  const [contextLocale] = useLocale("Calendar", getDefaultLocale);

  const mergedCellRender = (
    current: Dayjs | string | number,
    info: CellRenderInfo<Dayjs>
  ) => {
    if (info.type === "date") {
      return dateRender(current, info);
    }

    if (info.type === "month") {
      return monthRender(current, {
        ...info,
        locale: contextLocale?.lang,
      });
    }
  };

  return (
    <div
      className={classNames(
        calendarPrefixCls,
        {
          [`${calendarPrefixCls}-full`]: fullscreen,
          [`${calendarPrefixCls}-mini`]: !fullscreen,
          [`${calendarPrefixCls}-rtl`]: direction === "rtl",
        },
        className,
        rootClassName,
        hashId
      )}
      style={style}
    >
      {headerRender ? (
        headerRender({
          value: mergedValue,
          pickerValue: mergedPickerValue,
          type: mergedMode,
          onChange: onInternalSelect,
          onTypeChange: triggerModeChange,
        })
      ) : (
        <CalendarHeader
          prefixCls={calendarPrefixCls}
          value={mergedValue}
          generateConfig={generateConfig}
          mode={mergedMode}
          fullscreen={fullscreen}
          locale={contextLocale?.lang}
          validRange={validRange}
          onChange={onInternalSelect}
          onModeChange={triggerModeChange}
        />
      )}
      <RCPickerPanel
        value={mergedValue}
        prefixCls={prefixCls}
        locale={contextLocale?.lang}
        generateConfig={generateConfig}
        cellRender={mergedCellRender}
        onSelect={onInternalSelect}
        picker={panelMode}
        disabledDate={mergedDisabledDate}
        pickerValue={mergedPickerValue}
        onPickerValueChange={setMergedPickerValue}
        hideHeader
      />
    </div>
  );
};

export default BaseCalendar;
