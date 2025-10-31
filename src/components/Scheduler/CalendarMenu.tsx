import { TooltipPlacement } from "antd/es/tooltip";
import classNames from "classnames";
import { ReactNode } from "react";
import AppPopover from "src/components/base/AppPopover";
import AppTypography from "src/components/base/AppTypography";
import tw, { css, styled } from "twin.macro";

interface CalendarMenuProps {
  items: {
    title: string;
    onClick: () => void;
  }[];
  children?: ReactNode;
  placement?: TooltipPlacement;
  opened: boolean;
  change: (state: boolean) => void;
}

const CalendarMenu = ({
  items,
  children,
  placement = "rightTop",
  opened,
  change,
}: CalendarMenuProps) => {
  return (
    <>
      <AppPopover
        open={opened}
        onOpenChange={change}
        trigger={["click"]}
        placement={placement}
        content={
          <div>
            {items &&
              items.map((item, index) => (
                <AppTypography
                  key={item.title}
                  className={classNames(
                    "text-neutral-100 font-bold leading-[23px] w-[340px] text-center py-4 cursor-pointer",
                    index !== 0 && "border-t border-neutral-500"
                  )}
                  onClick={item.onClick}
                >
                  {item.title}
                </AppTypography>
              ))}
          </div>
        }
      >
        {children}
      </AppPopover>
    </>
  );
};

export default CalendarMenu;

export const Overlay = styled.div`
  ${tw`fixed inset-0 z-20`}
  ${css`
    background-color: rgba(0, 0, 0, 0.55);
  `}
`;
