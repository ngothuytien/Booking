import createIntlMiddleware from "next-intl/middleware";

export const locales = ["en"];

const intlMiddleware = createIntlMiddleware({
  locales,
  defaultLocale: "en",
});

export default intlMiddleware;
