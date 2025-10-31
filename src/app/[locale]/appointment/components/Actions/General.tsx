import { DetailAppointment } from "src/app/[locale]/appointment/components/Actions/Appointment";
import { DetailTimeReservation } from "src/app/[locale]/appointment/components/Actions/TimeReservation";
import useScheduler from "src/hooks/useScheduler";

export const GeneralActions = () => {
  const { isDrawerOpen, typeDrawer } = useScheduler();

  return (
    isDrawerOpen &&
    (typeDrawer === "APPOINTMENT" ? (
      <DetailAppointment open={isDrawerOpen} />
    ) : (
      <DetailTimeReservation open={isDrawerOpen} />
    ))
  );
};
