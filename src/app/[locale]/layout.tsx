import { Metadata } from "next";
import { NextIntlClientProvider, createTranslator } from "next-intl";
import { ReactNode } from "react";
import AppMainLoading from "src/components/AppMainLoading";
import DashboardLayout from "src/components/DashboardLayout";
import ThemeProvider from "src/components/ThemeProvider";
import AuthProvider from "src/providers/AuthProvider";
import { LoadingProvider } from "src/providers/LoadingProvider";
import LocationProvider from "src/providers/LocationProvider";
import ReactQueryProvider from "src/providers/ReactQueryProvider";
import { getLocaleMessages } from "src/utilities/locale";
import { getLocations } from "src/utilities/location";

type Props = {
  children: ReactNode;
  params: { locale: string };
};

export async function generateStaticParams() {
  return ["en", "vi"].map((locale) => ({ locale }));
}

export async function generateMetadata({
  params: { locale },
}: Props): Promise<Metadata> {
  const messages = await getLocaleMessages(locale);

  // You can use the core (non-React) APIs when you have to use next-intl
  // outside of components. Potentially this will be simplified in the future
  // (see https://next-intl-docs.vercel.app/docs/next-13/server-components).
  const t = createTranslator({ locale, messages });

  return {
    title: t("title"),
    icons: [{ rel: "icon", url: "/images/favicon.png" }],
    viewport: {
      initialScale: 1,
      width: "device-width",
      height: "device-height",
      minimumScale: 1,
      maximumScale: 1,
      userScalable: false,
    },
  };
}

export default async function LocaleLayout({
  children,
  params: { locale },
}: Props) {
  const messages = await getLocaleMessages(locale);
  const locations = await getLocations();

  return (
    <html lang={locale}>
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300;400;500;600;700;800;900&family=Nunito:ital,wght@0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;0,1000;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900;1,1000&family=Roboto:ital,wght@0,100;0,300;0,400;0,500;0,700;0,900;1,100;1,300;1,400;1,500;1,700;1,900&display=swap"
          rel="stylesheet"
        ></link>
        <meta
          name="Content-Security-Policy"
          content={`
          default-src 'self';
          script-src 'self';
          style-src 'self' https://fonts.gstatic.com https://fonts.googleapis.com;
          img-src 'self' https://www.bookingcampus.com;
        `}
        />
      </head>
      <body className="loading">
        <div id="first-load-loading">
          <AppMainLoading state={true} fullscreen />
        </div>
        <ReactQueryProvider>
          <AuthProvider>
            <NextIntlClientProvider locale={locale} messages={messages}>
              <ThemeProvider>
                <LoadingProvider component={AppMainLoading}>
                  <LocationProvider defaultLocations={locations}>
                    <DashboardLayout>{children}</DashboardLayout>
                  </LocationProvider>
                </LoadingProvider>
              </ThemeProvider>
            </NextIntlClientProvider>
          </AuthProvider>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
