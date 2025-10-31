"use client";

import { MenuOutlined } from "@ant-design/icons";
import { Grid } from "antd";
import classNames from "classnames";
import { usePathname } from "next/navigation";
import { ReactNode, useMemo } from "react";
import DashboardLayoutSidebar from "src/components/DashboardLayout/Sidebar";
import menuItems from "src/components/DashboardLayout/menuItems";
import AppButton from "src/components/base/AppButton";
import AppLayout, {
  AppLayoutContent,
  AppLayoutHeader,
} from "src/components/base/AppLayout";
import Logo from "src/components/icons/Logo";
import { useToggle } from "src/hooks/useToggle";

interface DashboardLayoutProps {
  children?: ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const noNav = ["/login"];
  const pathname = usePathname();
  // Handle sider
  const { sm } = Grid.useBreakpoint();
  const {
    state: sidebarShown,
    toggle: toggleSider,
    off: closeSidebar,
  } = useToggle();

  const collapsedWidth = useMemo(() => {
    return sm ? 64 : "100%";
  }, [sm]);

  const sidebarCollapsed = useMemo(() => {
    return sm ? true : !sidebarShown;
  }, [sm, sidebarShown]);

  return (
    <AppLayout className="min-h-[100dvh]">
      <AppLayoutHeader className="sm:hidden !bg-white h-14 flex items-center border-b border-b-neutral-400">
        <div className="flex justify-between items-center w-full px-4">
          <AppButton
            className="w-9 !h-9 rounded-lg !p-0 !leading-none"
            onClick={toggleSider}
          >
            <MenuOutlined className="text-primary-green-100"></MenuOutlined>
          </AppButton>
          <Logo />
        </div>
      </AppLayoutHeader>
      <AppLayout className="flex-grow !bg-[#F3F5F8]">
        {!noNav.includes(pathname) && (
          <DashboardLayoutSidebar
            collapsed={sidebarCollapsed}
            collapsedWidth={collapsedWidth}
            items={menuItems}
            onItemClick={closeSidebar}
          />
        )}
        <AppLayoutContent
          className={classNames(
            "bg-[#F3F5F8]",
            !sidebarCollapsed &&
              !sm &&
              "overflow-hidden h-[calc(100dvh-3.5rem)]"
          )}
        >
          {children}
        </AppLayoutContent>
      </AppLayout>
    </AppLayout>
  );
};

export default DashboardLayout;
