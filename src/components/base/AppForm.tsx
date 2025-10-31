"use client";

import { Form, FormItemProps } from "antd";
import { ErrorListProps, FormListProps, FormProps } from "antd/lib/form";
import { FormProviderProps } from "antd/lib/form/context";
import { ReactNode } from "react";
import styled from "styled-components";
import tw from "twin.macro";

export interface AppFormProps<Values>
  extends Omit<FormProps<Values>, "children"> {
  children?: ReactNode;
}

export default function AppForm<Values>(props: AppFormProps<Values>) {
  return <Form {...props} />;
}

export function AppFormItem(props: FormItemProps<any>) {
  return <StyledFormItem validateFirst {...props} />;
}
const StyledFormItem = styled(Form.Item)`
  ${tw`mb-3`}
  .ant-form-item-label {
    label {
      ${tw`text-base text-neutral-200 before:!content-['']`}
    }
  }
`;
export function AppFormList(props: FormListProps) {
  return <Form.List {...props} />;
}

export function AppFormProvider(props: FormProviderProps) {
  return <Form.Provider {...props} />;
}

export function AppFormErrorList(props: ErrorListProps) {
  return <Form.ErrorList {...props} />;
}

AppForm.useForm = Form.useForm;
AppForm.Item = Form.Item;
AppForm.List = Form.List;
AppForm.Provider = Form.Provider;
AppForm.ErrorList = Form.ErrorList;
AppForm.useFormInstance = Form.useFormInstance;
AppForm.useWatch = Form.useWatch;
