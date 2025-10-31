"use client";

import AppInputNumber, {
  AppInputNumberProps,
} from "src/components/base/AppInputNumber";
import tw, { styled } from "twin.macro";

interface AppInputCurrencyProps extends Omit<AppInputNumberProps, "prefix"> {}

const AppInputCurrency = (props: AppInputCurrencyProps) => {
  return (
    <StyledInputNumber placeholder="0.00" {...props} prefix="£" precision={2} />
  );
};

export default AppInputCurrency;

const StyledInputNumber = styled(AppInputNumber)`
  ${tw`!w-full`}
  &.ant-input-number-affix-wrapper {
    ${tw`!ps-4`}
  }

  .ant-input-number-prefix {
    ${tw`!pr-3 relative`}
    &::after {
      content: "";
      ${tw`w-[1px] h-5 bg-neutral-400 absolute right-0`}
    }

    & + .ant-input-number input {
      ${tw`!pl-2`}
    }
  }

  .ant-input-number-handler-wrap {
    ${tw`!hidden !invisible !opacity-0`};
  }
`;
