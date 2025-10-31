"use client";

import { DatePickerProps } from "antd";
import generatePicker from "antd/lib/date-picker/generatePicker";
import generateConfig from "src/utilities/dateGenerateConfig";

export type AppDatePickerProps = DatePickerProps;

const AppDatePicker = generatePicker(generateConfig);

export default AppDatePicker;
