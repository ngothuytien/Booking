"use client";

import { TabPaneProps, Tabs, TabsProps } from "antd";
import tw, { styled } from "twin.macro";

export interface AppTabsProps extends TabsProps {}

export default function AppTabs(props: AppTabsProps) {
  return <StyledTabs {...props} />;
}

const StyledTabs = styled(Tabs)`
  .ant-tabs-nav-list {
    ${tw`px-4`}

    .ant-tabs-tab {
      ${tw`
        py-2 px-6
      `}
    }
  }
`;

export function AppTabPane(props: TabPaneProps) {
  return <Tabs.TabPane {...props} />;
}
