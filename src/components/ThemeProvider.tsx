import { ReactNode } from "react";
import AntApp from "src/components/base/AntApp";
import AppConfigProvider from "src/components/base/AppConfigProvider";
import AntStyleProvider from "src/lib/AntStyleProvider";
import StyledComponentsRegistry from "src/lib/StyleRegistry";
import { theme } from "twin.macro";

interface ThemeProviderProps {
  children: ReactNode;
}

const ThemeProvider = ({ children }: ThemeProviderProps) => {
  return (
    <AntStyleProvider>
      <StyledComponentsRegistry>
        <AppConfigProvider
          theme={{
            token: {
              colorPrimary: theme`colors.primary-green.100`,
              fontFamily: "Nunito",
              boxShadow: "none",
              controlOutlineWidth: 0,
              colorPrimaryBg: theme`colors.primary-green.400`,
            },
            components: {
              Select: {
                colorText: theme`colors.neutral.100`,
                colorPrimaryActive: theme`colors.primary-green.400`,
              },
              Checkbox: {
                colorPrimaryActive: theme`colors.primary-green.100`,
              },
            },
          }}
        >
          <AntApp>{children}</AntApp>
        </AppConfigProvider>
      </StyledComponentsRegistry>
    </AntStyleProvider>
  );
};

export default ThemeProvider;
