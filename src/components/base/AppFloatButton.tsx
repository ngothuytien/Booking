"use client";

import { FloatButton, FloatButtonGroupProps, FloatButtonProps } from "antd";
import classNames from "classnames";
import { useMergedState } from "rc-util";
import tw, { styled } from "twin.macro";

export interface AppFloatButtonProps extends FloatButtonProps {}

export default function AppFloatButton(props: AppFloatButtonProps) {
  return <FloatButton {...props} />;
}

AppFloatButton.BackTop = FloatButton.BackTop;

AppFloatButton.Group = function AppFloatButtonGroup({
  onOpenChange,
  open,
  ...props
}: FloatButtonGroupProps) {
  const [mergedOpen, setMergedOpen] = useMergedState(() => open ?? false, {
    onChange: onOpenChange,
    value: open,
  });

  return (
    <>
      <div
        className={classNames(
          "fixed inset-0 bg-black bg-opacity-15 transition-all duration-300",
          mergedOpen ? "opacity-100 visible" : "opacity-0 invisible"
        )}
      ></div>
      <StyledFloatButtonGroup
        {...props}
        open={mergedOpen}
        onOpenChange={setMergedOpen}
      />
    </>
  );
};

const StyledFloatButtonGroup = styled(FloatButton.Group)`
  .ant-float-btn-group-wrap + .ant-float-btn-primary {
    .ant-float-btn-body {
      ${tw`!bg-white`}
    }
    .ant-float-btn-icon {
      ${tw`!text-neutral-100`}
    }
  }
`;
