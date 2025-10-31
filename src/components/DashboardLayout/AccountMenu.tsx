"use client";

import { Grid } from "antd";
import { signOut } from "next-auth/react";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";
import AppModal from "src/components/base/AppModal";
import AppPopover from "src/components/base/AppPopover";
import AppTypography from "src/components/base/AppTypography";
import { useToggle } from "src/hooks/useToggle";

interface AccountMenuProps {
  title: ReactNode;
  children: ReactNode;
}

const AccountMenu = ({ title, children }: AccountMenuProps) => {
  const t = useTranslations();
  const { sm } = Grid.useBreakpoint();
  const { state: opened, off: close, change } = useToggle();

  const handleSignOut = () => {
    signOut({ callbackUrl: "/" });
    close();
  };

  const content = (
    <div className="w-full max-w-[100vw] pt-2 border-t border-neutral-400">
      <div
        className="w-full h-full cursor-pointer hover:font-bold"
        onClick={handleSignOut}
      >
        <AppTypography className="leading-[22px] text-neutral-100">
          {t("actions.logout")}
        </AppTypography>
      </div>
    </div>
  );

  return (
    <>
      <AppPopover
        open={sm && opened}
        onOpenChange={change}
        title={title}
        trigger={["click"]}
        placement="rightTop"
        content={content}
      >
        {children}
      </AppPopover>
      {!sm && (
        <AppModal
          title={
            <AppTypography className="font-bold leading-9 text-2xl text-neutral-100">
              {title}
            </AppTypography>
          }
          open={opened}
          onCancel={close}
          closable={true}
          footer={null}
          width={400}
          centered
          destroyOnClose
          mobileStyle="bottom"
        >
          {content}
          {/* <div className="flex flex-row gap-3 mt-4 mb-6">
            <AppButton htmlType="button" onClick={close} block>
              {t("actions.cancel")}
            </AppButton>
          </div> */}
        </AppModal>
      )}
    </>
  );
};

export default AccountMenu;
