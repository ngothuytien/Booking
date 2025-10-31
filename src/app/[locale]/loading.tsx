"use client";

import AppMainLoading from "src/components/AppMainLoading";
import ThemeProvider from "src/components/ThemeProvider";

interface AppLoadingProps {}

const AppLoading = (props: AppLoadingProps) => {
  return (
    <ThemeProvider>
      <AppMainLoading state={true} fullscreen />
    </ThemeProvider>
  );
};

export default AppLoading;
