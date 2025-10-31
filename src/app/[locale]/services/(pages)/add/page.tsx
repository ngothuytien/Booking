import ServiceAddPage from "src/app/[locale]/services/components/ServicePageAdd";
import { BasePageProps } from "src/models/Page";
import { createTranslator } from "src/utilities/locale";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params: { locale } }: BasePageProps) {
  const t = await createTranslator(locale);

  return {
    title: t("services.add_title"),
  };
}

const AddService = () => {
  return <ServiceAddPage />;
};

export default AddService;
