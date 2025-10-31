"use client";

import { LeftOutlined } from "@ant-design/icons";
import { useRouter } from "next-intl/client";
import { ReactElement, ReactNode, useCallback } from "react";
import AppMainLoading from "src/components/AppMainLoading";
import AppCard from "src/components/base/AppCard";
import { twMerge } from "tailwind-merge";
import tw, { styled } from "twin.macro";

interface DashboardPageContentProps {
  children?: ReactNode;
  title?: string;
  backButton?: boolean;
  backTo?: string;
  onBackClick?: () => void;
  extra?: ReactElement;
  pageHeaderStickyOnMobile?: boolean;
  width?: string | number;
  className?: string;
  loading?: boolean;
  headerClassName?: string;
}

const DashboardPageContent = ({
  children,
  title,
  extra,
  backButton = false,
  backTo,
  onBackClick,
  pageHeaderStickyOnMobile,
  width = 932,
  className,
  loading,
  headerClassName,
}: DashboardPageContentProps) => {
  const router = useRouter();
  const handleBackClick = useCallback(() => {
    onBackClick ? onBackClick() : backTo && router.push(backTo);
  }, [backTo, onBackClick]);
  const isFull = width === "full";

  return (
    <div
      className={twMerge(
        "min-h-full bg-white sm:bg-transparent",
        "flex flex-col",
        isFull ? ["w-full"] : ["pb-4 sm:px-4"],
        className
      )}
      style={{ maxWidth: isFull ? "auto" : width }}
    >
      <div
        className={twMerge(
          "px-4 flex flex-col gap-6",
          "sm:px-0 sm:flex-row sm:justify-between sm:items-center",
          pageHeaderStickyOnMobile && [
            "fixed top-0 left-0 w-screen z-[999]",
            "bg-white border-b border-b-neutral-400",
            "sm:relative sm:top-auto sm:left-auto sm:w-full",
            "sm:bg-transparent sm:border-b-0",
            "gap-0 sm:gap-6",
          ],
          !isFull && ["min-h-18"],
          headerClassName
        )}
      >
        {title && (
          <div className="flex gap-4 items-center">
            {backButton && (
              <LeftOutlined
                className="text-2xl cursor-pointer"
                onClick={handleBackClick}
              />
            )}
            <h1 className="text-neutral-100 text-lg font-bold !mb-0">
              {title}
            </h1>
          </div>
        )}
        {extra}
      </div>
      <Loading state={!!loading} className="flex-1" fullscreen={true}>
        <AppCard
          className={twMerge(
            "!border-0 flex-1 flex flex-col",
            isFull && "rounded-none"
          )}
          bodyStyle={tw`p-0 h-full flex-1 flex flex-col`}
        >
          <div className={twMerge("flex-1", !isFull && ["p-4 sm:px-8"])}>
            {children}
          </div>
        </AppCard>
      </Loading>
    </div>
  );
};

export default DashboardPageContent;

const Loading = styled(AppMainLoading as any)`
  ${tw`flex-1 flex flex-col`}

  .ant-spin-container {
    ${tw`h-full flex-1 w-full relative flex flex-col`}
  }
`;
