import {
  ReactNode,
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import AppButton, { AppButtonProps } from "src/components/base/AppButton";
import AppModal from "src/components/base/AppModal";

interface ConfirmOptions {
  confirmStyle?: {
    type?: AppButtonProps["type"];
    fill?: AppButtonProps["fill"];
  };
  cancelStyle?: {
    type?: AppButtonProps["type"];
    fill?: AppButtonProps["fill"];
  };
  title?: ReactNode;
  description?: ReactNode;
  confirmText?: ReactNode;
  cancelText?: ReactNode;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export interface ConfirmRef {
  open: (options: ConfirmOptions) => void;
}

const ConfirmModal = forwardRef((_, ref) => {
  const [options, setOptions] = useState<ConfirmOptions>();
  const [opened, setOpened] = useState(false);
  const confirmed = useRef(false);

  const handleCancel = () => {
    setOpened(false);
    confirmed.current = false;
  };

  const handleConfirm = () => {
    setOpened(false);
    confirmed.current = true;
  };

  const handleAfterClose = () => {
    confirmed.current === true ? options?.onConfirm?.() : options?.onCancel?.();
  };

  useImperativeHandle(ref, () => ({
    open: (confirmOptions: ConfirmOptions) => {
      setOptions(confirmOptions);
      setOpened(true);
    },
  }));

  return (
    <AppModal
      open={opened}
      onCancel={handleCancel}
      afterClose={handleAfterClose}
      closable={false}
      footer={null}
      width={400}
      mobileStyle="bottom"
      centered
    >
      <div className="mb-4 mt-2">
        {typeof options?.title === "string" ? (
          <h4 className="text-2xl block mb-1 font-bold">{options?.title}</h4>
        ) : (
          options?.title
        )}
        {typeof options?.description === "string" ? (
          <p className="text-sm font-normal text-neutral-200">
            {options?.description}
          </p>
        ) : (
          options?.description
        )}
        <AppButton
          type={options?.confirmStyle?.type ?? "primary"}
          fill={options?.confirmStyle?.fill ?? "outlined"}
          className="mb-2 mt-7"
          onClick={handleConfirm}
          block
        >
          {options?.confirmText ?? "Confirm"}
        </AppButton>
        <AppButton
          type={options?.cancelStyle?.type ?? "default"}
          fill={options?.cancelStyle?.fill ?? "outlined"}
          onClick={handleCancel}
          block
        >
          {options?.cancelText ?? "Cancel"}
        </AppButton>
      </div>
    </AppModal>
  );
});

export default ConfirmModal;
