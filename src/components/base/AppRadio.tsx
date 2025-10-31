"use client";

import { Radio, RadioGroupProps, RadioProps } from "antd";
import { RadioButtonProps } from "antd/lib/radio/radioButton";
import styled from "styled-components";
import tw from "twin.macro";

export interface AppRadioProps extends RadioProps {}

export default function AppRadio(props: AppRadioProps) {
  return <StyledModal {...props} />;
}

const StyledModal = styled(Radio)`
  &.ant-radio-wrapper-checked:hover {
    .ant-radio-inner {
      ${tw`bg-primary-green-150 border-primary-green-150`}
    }
  }

  .ant-radio-inner {
    ${tw`relative w-5 h-5`}

    &::after {
      ${tw`
        bg-transparent
        opacity-0 !rotate-45 !scale-0 !-translate-x-1/2 !-translate-y-1/2
        w-[5.7px] h-[9.1px]
        border-2 border-solid border-white border-t-0
        absolute table top-[46%] left-1/2 rounded-none
      `}
      transition: all 0.2s cubic-bezier(0.12, 0.4, 0.29, 1.46) 0.1s;
      margin-block-start: 0;
      margin-inline-start: 0;
      border-inline-start: 0;
    }
  }

  .ant-radio-checked .ant-radio-inner {
    &::after {
      ${tw`
        opacity-100 !scale-100 !-translate-x-1/2 !-translate-y-1/2
      `}
    }
  }

  .ant-radio::after {
    display: none !important;
  }
`;
export function AppRadioButton(props: RadioButtonProps) {
  return <Radio.Button {...props} />;
}

export function AppRadioGroup(props: RadioGroupProps) {
  return <Radio.Group {...props} />;
}
