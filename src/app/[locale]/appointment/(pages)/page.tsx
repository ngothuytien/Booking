"use client";
import SchedulerContent from "src/app/[locale]/appointment/components/SchedulerContent";
import SchedulerHeader from "src/app/[locale]/appointment/components/SchedulerHeader";
import DashboardPageContent from "src/components/DashboardLayout/DashboardPageContent";

const AppointmentIndexPage = () => {
  return (
    <DashboardPageContent
      extra={<SchedulerHeader />}
      loading={false}
      width="full"
    >
      <SchedulerContent />
    </DashboardPageContent>
  );
};

export default AppointmentIndexPage;
