"use client";

import { Input, InputProps } from "antd";
import {
  GroupProps,
  InputRef,
  PasswordProps,
  SearchProps,
  TextAreaProps,
} from "antd/lib/input";
import {
  ForwardedRef,
  forwardRef,
  useCallback,
  useEffect,
  useState,
} from "react";
import Search from "src/components/icons/Search";
import { useDebounceFn } from "src/hooks/useDebounceFn";
import { twMerge } from "tailwind-merge";
import tw, { styled } from "twin.macro";

export interface AppInputProps extends InputProps {
  inputStyle?: "underline" | "bordered";
}

const AppInput = forwardRef(
  (
    { className = "", inputStyle = "bordered", ...props }: AppInputProps,
    ref: ForwardedRef<InputRef>
  ) => {
    return (
      <StyledInput
        {...props}
        className={twMerge(
          inputStyle === "underline"
            ? `
        text-xl !border-0 !border-b rounded-none !shadow-none
        placeholder:text-neutral-300 placeholder:font-medium
        hover:!border-primary-green-200 focus:!border-primary-green-200 bg-transparent px-0
      `
            : `text-base !px-4 !py-3 [&:not(.ant-input-affix-wrapper)_input]:!py-3 [&:not(.ant-input-affix-wrapper)_input]:!px-4 `,
          className
        )}
        ref={ref}
      />
    );
  }
);

AppInput.displayName = "AppInput";

const StyledInput = styled(Input)`
  .ant-input-show-count-suffix {
    ${tw`absolute bottom-[calc(100%+0.5rem)] right-0 whitespace-nowrap !text-xs !text-neutral-300`}
  }

  input {
    ${tw`!bg-transparent`}
  }

  .ant-input-clear-icon {
    ${tw`relative w-3 h-3`}
    svg {
      ${tw`hidden`}
    }

    &::before,
    &::after {
      ${tw`bg-neutral-300 block absolute`};
      content: "";
      height: 10px;
      width: 1px;
      top: 20%;
      left: 50%;
    }

    &::before {
      rotate: 45deg;
    }

    &::after {
      rotate: -45deg;
    }
  }
`;

export default AppInput;

export function AppInputPassword(props: PasswordProps) {
  return <Input.Password {...props} />;
}

export function AppInputTextArea({ className, ...props }: TextAreaProps) {
  return (
    <Input.TextArea
      {...props}
      className={twMerge(
        "!py-3 !px-4 text-base placeholder:text-neutral-300",
        className
      )}
    />
  );
}

export function AppInputGroup(props: GroupProps) {
  return <Input.Group {...props} />;
}

export function AppInputSearch({ className, ...props }: SearchProps) {
  return (
    <AppDebouncedInput
      {...props}
      prefix={<Search className="!text-primary-green-100 text-xl" />}
      className={twMerge(
        "w-full !bg-white-bg sm:!bg-white [&:not(.ant-input-affix-wrapper-focused)]:!border-white-bg",
        "!rounded-lg !py-2",
        className
      )}
      allowClear
    />
  );
}

interface DebouncedInputProps extends AppInputProps {
  wait?: number;
}

export const AppDebouncedInput = ({
  wait = 500,
  ...props
}: DebouncedInputProps) => {
  const [val, setVal] = useState(props.value);

  const { run: onChange } = useDebounceFn(
    useCallback(
      (event: React.ChangeEvent<HTMLInputElement>) => {
        props.onChange && props.onChange(event);
      },
      [props.onChange]
    ),
    { wait }
  );

  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setVal(event.target.value);
      onChange(event);
    },
    []
  );

  useEffect(() => {
    setVal(props.value);
  }, [props.value]);

  return <AppInput {...props} value={val} onChange={handleInputChange} />;
};
