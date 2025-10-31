"use client";

import { Grid } from "antd";
import { signOut, useSession } from "next-auth/react";
import { useEffect } from "react";
import ChooseLocation from "src/components/ChooseLocation";
import AccountMenu from "src/components/DashboardLayout/AccountMenu";
import {
  DashboardLayoutMenu,
  MenuItem,
} from "src/components/DashboardLayout/Menu";
import AppAvatar from "src/components/base/AppAvatar";
import { AppLayoutSider } from "src/components/base/AppLayout";
import AppTypography from "src/components/base/AppTypography";
import MapPin from "src/components/icons/MapPin";
import UkFlag from "src/components/icons/UkFlag";
import useLocation from "src/hooks/useLocation";
import { abbreviateName } from "src/utilities/string";
import { twMerge } from "tailwind-merge";
import tw, { styled } from "twin.macro";

interface DashboardLayoutSidebarProps {
  collapsedWidth: number | string;
  collapsed: boolean;
  items: MenuItem[];
  onItemClick?: () => void;
}

const DashboardLayoutSidebar = ({
  collapsedWidth,
  collapsed,
  items,
  onItemClick,
}: DashboardLayoutSidebarProps) => {
  const { data: session } = useSession();
  const { sm } = Grid.useBreakpoint();

  useEffect(() => {
    if (session?.error) {
      signOut({ callbackUrl: "/" });
    }
  }, [session]);

  // Handle location
  const { currentLocation, changeLocation } = useLocation();

  const accountTitle = (
    <div className="flex flex-col truncate">
      <AppTypography className="font-bold leading-[22px] text-neutral-100 truncate">
        {session?.user?.name}
      </AppTypography>
      <AppTypography className="leading-5 text-sm text-neutral-300 truncate">
        {session?.user?.email}
      </AppTypography>
    </div>
  );

  return (
    <StyledSider
      theme="light"
      collapsedWidth={collapsedWidth}
      collapsed={collapsed}
      width={"100%"}
      className={twMerge(
        "!min-w-0 !max-w-full pt-4 relative overflow-x-hidden overflow-y-auto h-[calc(100dvh-3.5rem)] sm:h-[100dvh]",
        "!sticky !top-0 left-0 z-30",
        "main-scrollbar"
      )}
    >
      <ChooseLocation
        type="dropdown"
        value={currentLocation?.id}
        onChange={changeLocation}
      >
        {({ toggleOpen, location, opened }) => (
          <div
            className={twMerge(
              "pl-3 pr-4 py-4 flex items-center gap-4 cursor-pointer hover:bg-neutral-500",
              "border-l-4 border-l-transparent",
              opened && "border-l-primary-green-100"
            )}
            onClick={toggleOpen}
          >
            <MapPin className="text-3.5xl" />
            {location ? (
              <div className="sm:hidden truncate">
                <p className="text-neutral-100 font-bold">{location.name}</p>
                <p className="text-neutral-300">{location.address}</p>
              </div>
            ) : null}
          </div>
        )}
      </ChooseLocation>
      <DashboardLayoutMenu items={items} onItemClick={onItemClick} />
      <div className="p-4 flex items-center gap-4">
        <UkFlag />{" "}
        <span className="text-neutral-100 font-bold sm:hidden">English</span>
      </div>
      {session && (
        <div className="sm:sticky sm:bottom-0 sm:right-0-0 w-full bg-white truncate">
          <AccountMenu title={accountTitle}>
            <div className="p-4 sm:p-2 flex items-center sm:justify-center gap-4 truncate">
              <AppAvatar
                className="border-0 cursor-pointer min-w-8"
                size={sm ? 40 : 32}
              >
                {abbreviateName(session.user?.name)}
              </AppAvatar>
              {!sm && accountTitle}
            </div>
          </AccountMenu>
        </div>
      )}
    </StyledSider>
  );
};

export default DashboardLayoutSidebar;

const StyledSider = styled(AppLayoutSider)`
  ${tw`border-r border-neutral-400 absolute sm:relative bottom-0 top-auto`}

  &.ant-layout-sider-collapsed {
    ${tw`hidden sm:block`}
  }

  .ant-layout-sider-children {
    ${tw`h-auto min-h-full flex flex-col`}
  }
`;
