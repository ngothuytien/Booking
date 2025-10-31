import StaffPageEdit from "src/app/[locale]/staffs/components/StaffPageEdit";

interface StaffEditPageProps {}

export const dynamic = "force-dynamic";

const StaffEditPage = (props: StaffEditPageProps) => {
  return <StaffPageEdit />;
};

export default StaffEditPage;
