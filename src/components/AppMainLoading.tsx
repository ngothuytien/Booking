"use client";

import AppSpin from "src/components/base/AppSpin";
import LoadingCircle from "src/components/icons/LoadingCircle";
import { LoadingComponentType } from "src/providers/LoadingProvider";
import { twMerge } from "tailwind-merge";

const AppMainLoading: LoadingComponentType<{
  fullscreen?: boolean;
  className?: string;
}> = ({ state, children, fullscreen = true, className }) => {
  return (
    <AppSpin
      spinning={state}
      className={twMerge(
        "!flex items-center justify-center",
        fullscreen
          ? "!min-h-[100dvh] !w-screen !fixed !z-[99999] top-0 left-0"
          : "!max-h-[unset]"
      )}
      wrapperClassName={className}
      indicator={
        <div className="loading-wrapper !static !w-auto !h-auto m-0">
          <LoadingCircle className="loading-icon animate-spin text-5xl" />
          <div className="loading-text mt-3 text-base font-normal">
            Loading...
          </div>
        </div>
      }
    >
      {children}
    </AppSpin>
  );
};

export default AppMainLoading;
