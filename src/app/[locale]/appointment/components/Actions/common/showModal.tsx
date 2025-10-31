import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import EventRepository from "src/app/[locale]/appointment/repositories/EventRepository";
import AppButton from "src/components/base/AppButton";
import AppModal from "src/components/base/AppModal";
import AppTypography from "src/components/base/AppTypography";
import useLocation from "src/hooks/useLocation";
import useNotification from "src/hooks/useNotification";
import usePartyId from "src/hooks/usePartyId";
import useScheduler from "src/hooks/useScheduler";
import { AppointmentStatus } from "src/models/Scheduler";

export const ShowAndNoShowModal = ({
  type,
  isOpen,
  onCancel,
  frmValue,
}: {
  type: string;
  isOpen: boolean;
  onCancel: () => void;
  frmValue: any;
}) => {
  const { editingAppointmentId } = useScheduler();
  const notification = useNotification();
  const queryClient = useQueryClient();
  const partyId = usePartyId() || "";
  const { currentLocation } = useLocation();
  const { closeDrawer } = useScheduler();

  const editReservationMutation = useMutation({
    mutationKey: ["events", editingAppointmentId, "delete"],
    mutationFn: async () => {
      return EventRepository.put(editingAppointmentId || "", {
        ...frmValue,
        location_id: currentLocation?.id,
        party_id: partyId,
        status:
          type === AppointmentStatus.NO_SHOW
            ? AppointmentStatus.NO_SHOW
            : AppointmentStatus.BOOKED,
      });
    },
    onSuccess() {
      notification.success({
        message: "Edit Appointment Successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["events"] });
      closeDrawer();
    },
    onError() {
      notification.error({
        message: "Edit Appointment Error",
      });
    },
  });

  const title = useMemo(() => {
    if (type === AppointmentStatus.NO_SHOW) {
      return (
        <div className="flex flex-col">
          <AppTypography className="text-2xl font-bold leading-8">
            No-Show Appointment
          </AppTypography>
          <AppTypography className="text-sm font-normal leading-5 text-gray-400">
            Do you want to change appointment?
          </AppTypography>
        </div>
      );
    }
    return (
      <div className="flex flex-col gap-1">
        <AppTypography className="text-2xl font-bold leading-8">
          Show Appointment
        </AppTypography>
        <AppTypography className="text-sm font-normal leading-5 text-gray-400">
          Do you want to change appointment?
        </AppTypography>
      </div>
    );
  }, [type]);
  return (
    <AppModal
      title={title}
      open={isOpen}
      onCancel={onCancel}
      centered
      footer={null}
      closable={false}
      mobileStyle="bottom"
    >
      <div className="flex flex-col gap-2">
        <AppButton
          type="primary"
          onClick={() => editReservationMutation.mutate()}
        >
          Yes
        </AppButton>
        <AppButton onClick={onCancel}>Go Back</AppButton>
      </div>
    </AppModal>
  );
};
