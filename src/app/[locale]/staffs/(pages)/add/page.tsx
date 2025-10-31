import StaffPageAdd from "src/app/[locale]/staffs/components/StaffPageAdd";
import { BasePageProps } from "src/models/Page";
import { createTranslator } from "src/utilities/locale";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params: { locale },
}: StaffAddPageProps) {
  const t = await createTranslator(locale);

  return {
    title: t("staff.add_title"),
  };
}

interface StaffAddPageProps extends BasePageProps {}

const StaffAddPage = (props: StaffAddPageProps) => {
  return <StaffPageAdd />;
};

export default StaffAddPage;
