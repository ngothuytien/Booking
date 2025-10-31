import { BasePageProps } from "src/models/Page";
import { ReservationFrmProvider } from "src/providers/ReservationFrmProvider";
import SchedulerProvider from "src/providers/SchedulerProvider";
import { createTranslator } from "src/utilities/locale";

interface AppointmentIndexPageProps extends BasePageProps {}

export async function generateMetadata({
  params: { locale },
}: AppointmentIndexPageProps) {
  const t = await createTranslator(locale);

  return {
    title: t("scheduler.screen_list.title"),
  };
}

export default function AppointmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SchedulerProvider>
      <ReservationFrmProvider>{children}</ReservationFrmProvider>
    </SchedulerProvider>
  );
}
