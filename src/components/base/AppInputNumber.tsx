"use client";

import { InputNumber, InputNumberProps } from "antd";
import styled from "styled-components";
import tw from "twin.macro";

export interface AppInputNumberProps extends InputNumberProps {}

const AppInputNumber = styled(InputNumber)<{
  inputStyle?: "underlined" | "bordered";
}>`
  ${tw`w-full h-auto`}
  .ant-input-number-handler-wrap {
    display: none;
  }
  input {
    ${tw`!h-auto text-base`}
  }

  ${({ inputStyle = "bordered" }) =>
    inputStyle === "underlined"
      ? tw`!border-0 !border-b rounded-none text-xl
        !shadow-none hover:!border-primary-600 focus:!border-primary-600  bg-transparent`
      : tw``}

  &.ant-input-number-focused {
    ${({ inputStyle = "bordered" }) =>
      inputStyle === "underlined" ? tw`!border-primary-600` : ""}
  }
  input {
    ${({ inputStyle = "bordered" }) =>
      inputStyle === "underlined"
        ? tw`!px-0 placeholder:!font-medium placeholder:!text-secondary-800`
        : tw`!px-4 !py-3`}
  }
`;

export default AppInputNumber;
