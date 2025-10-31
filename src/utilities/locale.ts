import { createTranslator as nCreateTranslator } from "next-intl";
import { notFound } from "next/navigation";
const loadedMessages: Record<string, any> = {};

export async function getLocaleMessages(locale: string) {
  try {
    if (!loadedMessages[locale]) {
      loadedMessages[locale] = (
        await import(`src/messages/${locale}.json`)
      ).default;
    }

    return loadedMessages[locale];
  } catch (error) {
    notFound();
  }
}

export async function createTranslator(locale: string) {
  const messages = await getLocaleMessages(locale);
  const t = nCreateTranslator({ locale, messages });

  return t;
}
