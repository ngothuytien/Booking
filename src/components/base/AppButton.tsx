"use client";

import { Button, ButtonProps } from "antd";
import { VariantProps, cva } from "class-variance-authority";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";
import AppModal from "src/components/base/AppModal";
import { useToggle } from "src/hooks/useToggle";
import { twMerge } from "tailwind-merge";

const buttonVariants = cva(
  ["app-btn", "!h-auto disabled:!opacity-50 disabled:cursor-not-allowed"],
  {
    variants: {
      type: {
        default: [
          "!bg-transparent !border-neutral-400",
          "[&:not(:disabled)]:hover:!text-neutral-200",
        ],
        primary: [
          "!bg-primary-green-100 !border-primary-green-100",
          "[&:not(:disabled)]:hover:!bg-primary-green-200 [&:not(:disabled)]:hover:!border-primary-green-200",
          "focus:!bg-primary-green-200 focus:!border-primary-green-200",
          "focus-visible:!bg-primary-green-200 focus-visible:!border-primary-green-200",
        ],
        success: [
          "!bg-success-100 !border-success-100",
          "[&:not(:disabled)]:hover:!bg-success-200 [&:not(:disabled)]:hover:!border-success-200",
          "focus:!bg-success-200 focus:!border-success-200",
          "focus-visible:!bg-success-200 focus-visible:!border-success-200",
        ],
        warning: [
          "!bg-warning-100 !border-warning-100",
          "[&:not(:disabled)]:hover:!bg-warning-200 [&:not(:disabled)]:hover:!border-warning-200",
          "focus:!bg-warning-200 focus:!border-warning-200",
          "focus-visible:!bg-warning-200 focus-visible:!border-warning-200",
        ],
        danger: [
          "!bg-danger-100 !border-danger-100",
          "[&:not(:disabled)]:hover:!bg-danger-200 [&:not(:disabled)]:hover:!border-danger-200",
          "focus:!bg-danger-200 focus:!border-danger-200",
          "focus-visible:!bg-danger-200 focus-visible:!border-danger-200",
        ],
      },
      shape: {
        rounded: ["!rounded-6xl"],
        rectangular: ["!rounded-none"],
        default: ["!rounded-lg"],
      },
      size: {
        sm: ["!text-sm !font-normal !py-1 !px-3"],
        md: ["!text-base !font-normal !py-1 !px-3"],
        lg: ["!text-lg !font-normal !py-2 !px-3"],
        xl: ["!text-lg !font-bold !py-3 !px-6"],
      },
      fill: {
        full: ["!text-white"],
        outlined: [
          " !bg-transparent",
          "[&:not(:disabled)]:hover:!bg-transparent",
          "focus:!bg-transparent",
          "disabled:!bg-transparent",
          "focus-visible:!bg-transparent",
        ],
        none: [
          "!bg-transparent !border-transparent",
          "[&:not(:disabled)]:hover:!bg-transparent [&:not(:disabled)]:hover:!border-transparent",
          "focus:!bg-transparent focus:!border-transparent",
          "disabled:!bg-transparent disabled:!border-transparent",
          "focus-visible:!bg-transparent focus-visible:!border-transparent",
        ],
      },
    },
    compoundVariants: [
      {
        type: "default",
        fill: ["full", "outlined", "none"],
        className: "!text-neutral-100 !bg-transparent",
      },
      {
        type: "primary",
        fill: ["outlined", "none"],
        className:
          "!text-primary-green-100  [&:not(:disabled)]:hover:!text-primary-green-200",
      },
      {
        type: "success",
        fill: ["outlined", "none"],
        className:
          "!text-success-100  [&:not(:disabled)]:hover:!text-success-200",
      },
      {
        type: "warning",
        fill: ["outlined", "none"],
        className:
          "!text-warning-100 [&:not(:disabled)]:hover:!text-warning-200",
      },
      {
        type: "danger",
        fill: ["outlined", "none"],
        className: "!text-danger-100 [&:not(:disabled)]:hover:!text-danger-200",
      },
    ],
  }
);

export type AppButtonProps = Omit<ButtonProps, "type" | "shape" | "size"> &
  VariantProps<typeof buttonVariants> & {};

function AppButton({
  className = "",
  type = "default",
  shape = "default",
  size = "xl",
  fill = "full",
  ...props
}: AppButtonProps) {
  return (
    <Button
      {...props}
      className={twMerge(
        buttonVariants({ type, shape, size, fill }),
        className
      )}
    />
  );
}

interface ButtonConfirmDeleteProps extends Omit<AppButtonProps, "title"> {
  title: ReactNode;
  description: ReactNode;
  onConfirm?: () => void;
  mask?: boolean;
  onPopupOpen?: () => void;
  onCancel?: () => void;
}

AppButton.ConfirmDelete = function AppButtonConfirmDelete({
  title,
  description,
  onConfirm,
  mask,
  onPopupOpen,
  onCancel,
  ...props
}: ButtonConfirmDeleteProps) {
  const t = useTranslations();

  const {
    state: confirmModalOpened,
    on: openConfirmModal,
    off: closeConfirmModal,
  } = useToggle();

  const openModal = (event: React.MouseEvent<HTMLElement, MouseEvent>) => {
    event.preventDefault();
    event.stopPropagation();
    console.log(onPopupOpen);

    onPopupOpen?.();
    openConfirmModal();
  };

  const confirm = () => {
    onConfirm?.();
    closeConfirmModal();
  };

  const handleCancel = () => {
    closeConfirmModal();
    onCancel?.();
  };

  return (
    <>
      <AppButton {...props} onClick={openModal} />
      <AppModal
        open={confirmModalOpened}
        onCancel={handleCancel}
        mask={mask}
        closable={false}
        footer={null}
        width={400}
        mobileStyle="bottom"
        centered
      >
        <div className="mb-4 mt-2">
          <h4 className="text-2xl block mb-1 font-bold">{title}</h4>
          <p className="text-sm font-normal text-neutral-200">{description}</p>
          <AppButton
            type="danger"
            fill="outlined"
            className="mb-2 mt-7"
            onClick={confirm}
            block
          >
            {t("actions.delete")}
          </AppButton>
          <AppButton
            type="default"
            fill="outlined"
            onClick={closeConfirmModal}
            block
          >
            {t("actions.cancel")}
          </AppButton>
        </div>
      </AppModal>
    </>
  );
};

export default AppButton;
