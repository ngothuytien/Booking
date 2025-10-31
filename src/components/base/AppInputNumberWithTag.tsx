import classNames from "classnames";
import { useMergedState } from "rc-util";
import { ReactElement, useCallback, useMemo } from "react";
import AppButton from "src/components/base/AppButton";
import AppForm, { AppFormItem } from "src/components/base/AppForm";
import AppInputNumber from "src/components/base/AppInputNumber";
import AppModal from "src/components/base/AppModal";
import { useToggle } from "src/hooks/useToggle";

export interface AppInputNumberTagComponentProps {
  value?: number;
  selected?: boolean;
  disabled?: boolean;
  isCustom?: boolean;
  className?: string;
  onClick?: (value?: number) => void;
}

export type AppInputNumberTagComponent = (
  props: AppInputNumberTagComponentProps
) => ReactElement | null;

interface AppInputNumberWithTagProps {
  defaultValue?: number;
  value?: number;
  options?: number[];
  onChange?: (value?: number) => void;
  tagComponent?: AppInputNumberTagComponent;
  disabled?: boolean;
  title?: string;
  placeholder?: string;
  className?: string;
}

const AppInputNumberWithTag = ({
  defaultValue,
  value,
  options,
  onChange,
  disabled,
  title,
  placeholder,
  className,
  tagComponent: TagComponent = DefaultTagComponent,
}: AppInputNumberWithTagProps) => {
  const [mergedValue, setMergedValue] = useMergedState(() => value, {
    value,
    defaultValue,
    onChange,
  });

  const handleUpdateValue = useCallback((val?: number) => {
    if (val !== undefined) {
      setMergedValue(val);
    }
  }, []);

  // Handle custom value
  const [customValue, setCustomValue] = useMergedState<number | undefined>(
    () => undefined,
    {
      onChange,
    }
  );

  const {
    state: customValueModalOpened,
    on: openCustomValueModal,
    off: closeCustomValueModal,
  } = useToggle();

  const isCustomValue = useMemo(() => {
    return options
      ? options?.findIndex((num) => mergedValue === num) === -1
      : true;
  }, [mergedValue, options]);

  const handleUpdateCustomValue = useCallback(
    ({ value }: { value: number }) => {
      setCustomValue(value);
      closeCustomValueModal();
    },
    []
  );

  return (
    <div
      className={classNames(
        "inline-flex gap-2 overflow-x-auto snap-x snap-mandatory",
        className
      )}
    >
      {options?.map((num, index) => (
        <TagComponent
          key={index}
          value={num}
          isCustom={false}
          selected={num === mergedValue}
          disabled={disabled}
          onClick={handleUpdateValue}
          className="snap-start"
        />
      ))}
      <TagComponent
        value={isCustomValue ? mergedValue : undefined}
        selected={isCustomValue}
        disabled={disabled}
        onClick={openCustomValueModal}
        className="snap-start"
        isCustom
      />

      <AppModal
        open={customValueModalOpened}
        onCancel={closeCustomValueModal}
        width={400}
        mobileStyle="bottom"
        footer={null}
        closable={false}
        destroyOnClose
        centered
      >
        <AppForm
          initialValues={{ value: customValue }}
          onFinish={handleUpdateCustomValue}
        >
          {title ? (
            <h4 className="font-bold text-2xl text-neutral-100 mb-4">
              {title}
            </h4>
          ) : null}
          <AppFormItem
            name="value"
            rules={[{ type: "number", required: true }]}
          >
            <AppInputNumber placeholder={placeholder} inputStyle="bordered" />
          </AppFormItem>

          <AppButton type="primary" htmlType="submit" block>
            OK
          </AppButton>
        </AppForm>
      </AppModal>
    </div>
  );
};

export default AppInputNumberWithTag;

const DefaultTagComponent: AppInputNumberTagComponent = ({
  value,
  selected,
  disabled,
  isCustom,
  onClick,
  className,
}) => {
  const handleClick = () => {
    if (!disabled) {
      onClick?.(value);
    }
  };

  return (
    <span
      className={classNames(
        className,
        "inline-block py-1 px-2 border-2 rounded",
        disabled ? "cursor-not-allowed" : "cursor-pointer",
        selected ? "border-primary-green-100" : "border-neutral-300"
      )}
      onClick={handleClick}
    >
      {value ?? "--"}
      {isCustom ? (
        <>
          <br /> Custom
        </>
      ) : null}
    </span>
  );
};
