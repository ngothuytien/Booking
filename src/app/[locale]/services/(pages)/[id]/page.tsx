import ServiceEditPage from "src/app/[locale]/services/components/ServicePageEdit";
import { BasePageProps } from "src/models/Page";
import { createTranslator } from "src/utilities/locale";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params: { locale },
}: EditServiceProps) {
  const t = await createTranslator(locale);

  return {
    title: t("services.edit_title"),
  };
}

interface EditServiceProps extends BasePageProps<{ id: string }> {}

const EditService = async () => {
  return <ServiceEditPage />;
};

export default EditService;
