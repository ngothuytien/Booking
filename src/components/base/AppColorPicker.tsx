import { CheckOutlined } from "@ant-design/icons";
import { Grid } from "antd";
import { useTranslations } from "next-intl";
import AppModal from "src/components/base/AppModal";
import ColorCircle from "src/components/icons/ColorCircle";
import ColorCircleFilled from "src/components/icons/ColorCircleFilled";
import { colorList } from "src/constants/colors";
import { useToggle } from "src/hooks/useToggle";
import { twMerge } from "tailwind-merge";

interface AppColorPickerProps {
  value?: string;
  onChange?: (value?: string) => void;
  colors?: string[];
}

const AppColorPicker = ({
  value,
  onChange,
  colors = colorList,
}: AppColorPickerProps) => {
  const { sm } = Grid.useBreakpoint();

  const t = useTranslations();
  const {
    state: modalOpened,
    toggle: toggleModal,
    off: closeModal,
  } = useToggle();

  const selectOption = (color?: string) => {
    onChange?.(color);
    closeModal();
  };

  return (
    <>
      <ColorOption color={value} selected={!!value} onClick={toggleModal} />
      <AppModal
        title={t("components.color_picker.title")}
        open={modalOpened}
        width={700}
        footer={null}
        onCancel={closeModal}
        closable={sm}
        mobileStyle="bottom"
      >
        <div className="max-h-[calc(100dvh-164px)] overflow-auto border-t border-t-neutral-400 sm:border-t-0">
          <div className="flex items-center gap-4 mb-8 mt-9 px-1">
            <ColorOption
              selected={!value}
              onClick={() => selectOption(undefined)}
            />
            <div className="text-neutral-300 text-sm">
              {t("components.color_picker.help_text_1")}
              <br />
              {t("components.color_picker.help_text_2")}
            </div>
          </div>
          <div className="grid grid-cols-3 xs:grid-cols-5 sm:grid-cols-6 md:grid-cols-8 gap-8">
            {colors.map((color) => (
              <ColorOption
                key={color}
                color={color}
                selected={color === value}
                onClick={() => selectOption(color)}
              />
            ))}
          </div>
        </div>
      </AppModal>
    </>
  );
};

export default AppColorPicker;

export interface ColorOptionProps {
  color?: string;
  selected?: boolean;
  onClick?: () => void;
}

const ColorOption = ({ color, selected, onClick }: ColorOptionProps) => {
  return (
    <span
      className={twMerge(
        "text-white text-center !leading-[3rem] cursor-pointer",
        "relative inline-block h-12 w-12 rounded-full"
      )}
      style={{ backgroundColor: color }}
      onClick={onClick}
    >
      {!color &&
        (selected ? (
          <ColorCircleFilled className="text-5xl absolute inset-0 z-0" />
        ) : (
          <ColorCircle className="text-5xl absolute inset-0 z-0" />
        ))}
      {selected && <CheckOutlined className="relative z-3" />}
    </span>
  );
};
