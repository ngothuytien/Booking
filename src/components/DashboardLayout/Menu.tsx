"use client";

import { ItemType } from "antd/lib/menu/hooks/useItems";
import { usePathname, useRouter } from "next-intl/client";
import {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import AppMenu from "src/components/base/AppMenu";
import { pathMatched } from "src/utilities/route";
import tw, { styled } from "twin.macro";

export interface MenuItem<
  P extends string = __next_route_internal_types__.RouteImpl<string>
> {
  label: string;
  icon?: ReactNode;
  path: P | string;
  exact?: boolean;
  children?: MenuItem[];
}

interface DashboardLayoutMenuProps {
  items: MenuItem[];
  onItemClick?: () => void;
}

export const DashboardLayoutMenu = ({
  items,
  onItemClick,
}: DashboardLayoutMenuProps) => {
  const pathname = usePathname();
  const router = useRouter();

  const [activeKey, setActiveKey] = useState<string>("");
  const [openKeys, setOpenKeys] = useState<string[]>([]);

  const onOpenChange = useCallback((keys: string[]) => {
    setOpenKeys(keys);
  }, []);

  const setCurrentMenuItem = useCallback(
    (curItems: MenuItem[], parent?: MenuItem) => {
      for (const item of curItems) {
        if (item === null) {
          continue;
        }

        if (pathMatched(pathname, item.path ?? "")) {
          if (item.children) {
            const openKey = item.path ? `${item.path}-group` : "";
            if (parent) {
              setOpenKeys((current) => [...current, openKey]);
            } else {
              setOpenKeys([openKey]);
            }
            setCurrentMenuItem(item.children, item);
            return;
          } else if (pathMatched(pathname, item.path ?? "", item.exact)) {
            setActiveKey(item.path ?? "");
            return;
          }
        }
      }
      if (!parent) {
        setOpenKeys([]);
        setActiveKey("");
      }
    },
    [pathname]
  );

  useEffect(() => {
    setCurrentMenuItem(items);
  }, [setCurrentMenuItem, items]);

  useEffect(() => {
    setActiveKey(pathname);
    onItemClickRef.current?.();
  }, [pathname]);

  // Handle menu items for render
  const onItemClickRef = useRef(onItemClick);
  onItemClickRef.current = onItemClick;

  const generateMenuItems = useCallback((items: MenuItem[]): ItemType[] => {
    return items.reduce<ItemType[]>((result, item) => {
      if (item.children) {
        result.push({
          key: item.path ? `${item.path}-group` : "",
          icon: item.icon,
          label: item.label,
          children: generateMenuItems(item.children),
        });
      } else {
        result.push({
          key: item.path ?? "",
          label: item.label,
          icon: item.icon,
          onClick: () => {
            if (window.location.pathname === item.path) {
              window.location.reload();
            } else {
              router.push(item.path);
            }
          },
        });
      }

      return result;
    }, []);
  }, []);

  const menuItems = useMemo(() => {
    return generateMenuItems(items);
  }, [items]);

  return (
    <StyledMenu
      className="flex-grow"
      items={menuItems}
      activeKey="test"
      openKeys={openKeys}
      selectedKeys={[activeKey]}
      onOpenChange={onOpenChange}
    />
  );
};

const StyledMenu = styled(AppMenu)`
  ${tw`!border-e-0`}
  .ant-menu-item {
    ${tw`!h-16 leading-[4rem] !flex !items-center mx-0 !ms-0 !me-0 !rounded-none`}

    &::before {
      content: "";
      ${tw`absolute left-0 top-0 h-full w-0 bg-primary-green-100 transition-all duration-300`};
    }

    .ant-menu-item-icon {
      ${tw`!text-[2rem]`}
    }

    .ant-menu-title-content {
      ${tw`text-neutral-100 font-bold`}
    }

    &.ant-menu-item-active,
    &.ant-menu-item-selected {
      ${tw`text-primary-green-100 relative !bg-transparent`}

      &::before {
        ${tw`w-1`};
      }

      .ant-menu-title-content {
        ${tw`text-primary-green-100`}
      }
    }
  }

  &.ant-menu-inline-collapsed {
    .ant-menu-item {
      ${tw`sm:justify-center ps-4 pe-4 w-full`}

      .ant-menu-item-icon {
        ${tw`!text-[2rem]`}
      }

      .ant-menu-title-content {
        ${tw`opacity-100 sm:opacity-0 sm:hidden`}
      }
    }
  }
`;
