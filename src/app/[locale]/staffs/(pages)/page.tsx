import StaffPageList from "src/app/[locale]/staffs/components/StaffPageList";
import { BasePageProps } from "src/models/Page";
import { createTranslator } from "src/utilities/locale";

interface StaffPageProps extends BasePageProps {}

export async function generateMetadata({ params: { locale } }: StaffPageProps) {
  const t = await createTranslator(locale);

  return {
    title: t("staff.screen_list.title"),
  };
}

const StaffPage = () => {
  return <StaffPageList />;
};

export default StaffPage;
