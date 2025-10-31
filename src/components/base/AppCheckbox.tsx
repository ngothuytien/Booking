"use client";

import { Checkbox as AntCheckbox } from "antd";
import { CheckboxChangeEvent, CheckboxGroupProps } from "antd/lib/checkbox";
import { CheckboxOptionType, CheckboxValueType } from "antd/lib/checkbox/Group";
import { ReactElement, ReactNode, useEffect, useState } from "react";
import { CheckboxProps } from "src/components/base/BaseCheckbox";

export interface AppCheckboxProps extends CheckboxProps {}

export default function AppCheckbox(props: AppCheckboxProps) {
  return <AntCheckbox {...props} />;
}

export interface AppCheckboxGroupProps
  extends Omit<CheckboxGroupProps, "children"> {
  children: (
    checkAllNode: ReactNode,
    options: CheckboxOptionType[]
  ) => ReactElement;
  options: CheckboxOptionType[];
  checkAllLabel?:
    | ReactNode
    | ((
        value: CheckboxValueType[] | undefined,
        options: CheckboxOptionType[]
      ) => ReactElement);
}

AppCheckbox.Group = function AppCheckboxGroup({
  children,
  checkAllLabel,
  options,
  value,
  onChange,
  ...props
}: AppCheckboxGroupProps) {
  const [indeterminate, setIndeterminate] = useState(true);
  const [checkAll, setCheckAll] = useState(false);

  const onCheckboxGroupChange = (list: CheckboxValueType[]) => {
    onChange?.(list);
    setIndeterminate(!!list.length && list.length < options.length);
    setCheckAll(list.length === options.length);
  };

  const onCheckAllChange = (e: CheckboxChangeEvent) => {
    onChange?.(e.target.checked ? options.map((option) => option.value) : []);
    setIndeterminate(false);
    setCheckAll(e.target.checked);
  };

  useEffect(() => {
    setIndeterminate(!!value?.length && value?.length < options.length);
    setCheckAll(value?.length === options.length);
  }, [value]);

  const checkAllNode = (
    <AntCheckbox
      checked={checkAll}
      indeterminate={indeterminate}
      onChange={onCheckAllChange}
      skipGroup
    >
      {typeof checkAllLabel === "function"
        ? checkAllLabel(value, options)
        : checkAllLabel}
    </AntCheckbox>
  );

  return (
    <AntCheckbox.Group
      value={value}
      onChange={onCheckboxGroupChange}
      {...props}
    >
      {children(checkAllNode, options)}
    </AntCheckbox.Group>
  );
};
