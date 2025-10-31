import ServicesListPage from "src/app/[locale]/services/components/ServicePageList";
import { BasePageProps } from "src/models/Page";
import { createTranslator } from "src/utilities/locale";

interface ServicesPageProps extends BasePageProps {}

export async function generateMetadata({
  params: { locale },
}: ServicesPageProps) {
  const t = await createTranslator(locale);

  return {
    title: t("services.screen_list.title"),
  };
}

const ServicesPage = async () => {
  // const categoriesResponse = await ProductCategoryRepository.get({
  //   locationId: (await getCurrentLocation())?.id,
  //   includeProducts: true,
  // })
  //   .then((res) => res.json())
  //   .then((cates) => {
  //     const mappedCates = cates.data.map((cate) =>
  //       transformCategoryWithProductToServiceByCategory(cate)
  //     );
  //     return mappedCates;
  //   })
  //   .catch(() => []);

  return <ServicesListPage />;
};

export default ServicesPage;
