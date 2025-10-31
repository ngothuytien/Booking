import { ClockCircleFilled } from "@ant-design/icons";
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

export const ConsentModal = ({
  type,
  isOpen,
  onCancel,
  addDetailClient,
  isPending,
}: {
  type?: "DELETE" | "CANCEL" | "WALKIN" | "CONFLICT";
  isOpen: boolean;
  onCancel: () => void;
  addDetailClient?: () => void;
  isPending?: boolean;
}) => {
  const { editingAppointmentId, draftAppointment } = useScheduler();
  const notification = useNotification();
  const queryClient = useQueryClient();
  const { closeDrawer } = useScheduler();
  const { currentLocation } = useLocation();
  const partyId = usePartyId() || "";

  const deleteReservationMutation = useMutation({
    mutationKey: ["events", editingAppointmentId, "delete"],
    mutationFn: async () => {
      return EventRepository.delete(editingAppointmentId || "");
    },
    async onSuccess() {
      notification.success({
        message: "Delete Appointment Successfully",
      });
      await queryClient.invalidateQueries({ queryKey: ["events"] });
      closeDrawer();
    },
    onError() {
      notification.error({
        message: "Delete Appointment Failed",
      });
    },
  });

  // Hanld cancel reservation
  const cancelReservationMutation = useMutation({
    mutationKey: ["events"],
    mutationFn: () => {
      return EventRepository.put(editingAppointmentId || "", {
        ...draftAppointment,
        location_id: currentLocation?.id || "",
        party_id: partyId || "",
        status: AppointmentStatus.CANCELLED,
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["events"] });
      closeDrawer();
      notification.success({
        message: "Cancel Appointment Successfully",
      });
    },
    onError: () => {
      notification.error({
        message: "Cancel Appointment Error",
      });
    },
  });

  // Hanld add reservation
  const addReservationMutation = useMutation({
    mutationKey: ["events"],
    mutationFn: () => {
      return EventRepository.post({
        ...draftAppointment,
        location_id: currentLocation?.id || "",
        party_id: partyId || "",
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["events"] });
      closeDrawer();
      notification.success({
        message: "Add Block Time Successfully",
      });
    },
    onError: () => {
      notification.error({
        message: "Add Block Time Error",
      });
    },
  });

  // Hanld edit reservation
  const editReservationMutation = useMutation({
    mutationKey: ["events"],
    mutationFn: () => {
      return EventRepository.put(editingAppointmentId || "", {
        ...draftAppointment,
        location_id: currentLocation?.id || "",
        party_id: partyId || "",
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["events"] });
      closeDrawer();
      notification.success({
        message: "Edit Block Time Successfully",
      });
    },
    onError: () => {
      notification.error({
        message: "Edit Block Time Error",
      });
    },
  });

  const saveWithConflictSchedular = () => {
    editingAppointmentId
      ? editReservationMutation.mutate()
      : addReservationMutation.mutate();
  };

  const handleConfirm = (
    type?: "DELETE" | "CANCEL" | "WALKIN" | "CONFLICT"
  ) => {
    switch (type) {
      case "DELETE":
        return deleteReservationMutation.mutate();
      case "CANCEL":
        return cancelReservationMutation.mutate();
      case "WALKIN":
        return addDetailClient && addDetailClient();
      case "CONFLICT":
        return saveWithConflictSchedular();
    }
  };

  const title = useMemo(() => {
    switch (type) {
      case "DELETE":
        return (
          <div className="flex flex-col">
            <AppTypography className="text-2xl font-bold leading-8">
              Would you like to delete the appointment?
            </AppTypography>
            <AppTypography className="text-sm font-normal leading-5 text-gray-400">
              This action cannot be undone.
            </AppTypography>
          </div>
        );
      case "CANCEL":
        return (
          <div className="flex flex-col gap-1">
            <AppTypography className="text-2xl font-bold leading-8">
              Cancel the appointment?
            </AppTypography>
            <AppTypography className="text-sm font-normal leading-5 text-gray-400">
              Do you want to cancel the appointment?
            </AppTypography>
          </div>
        );
      case "WALKIN":
        return (
          <div className="flex flex-col gap-1">
            <AppTypography className="text-2xl font-bold leading-8">
              New Client ?
            </AppTypography>
            <AppTypography className="text-sm font-normal leading-5 text-gray-400">
              Add client details so that you can send appointment reminders and
              encourage them to book with you again
            </AppTypography>
          </div>
        );
      case "CONFLICT":
        return (
          <div className="flex flex-col gap-2 align-middle items-center justify-center">
            <ClockCircleFilled className="mb-4 text-5xl text-warning-100" />
            <AppTypography className="text-2xl font-bold leading-8">
              Schedule Conflict
            </AppTypography>
            <AppTypography className="text-sm font-normal leading-5 text-gray-400 line-clamp-2">
              This appointment conflicts with another appointment. Continue?
            </AppTypography>
          </div>
        );
    }
  }, [type]);

  const ConfirmButtonTittle = useMemo(() => {
    switch (type) {
      case "DELETE":
        return "Delete";
      case "CANCEL":
        return "Cancel";
      case "WALKIN":
        return "Add client details";
      case "CONFLICT":
        return "Continue";
    }
  }, [type]);

  return (
    <AppModal
      title={title}
      open={isOpen}
      onCancel={onCancel}
      centered
      footer={null}
      closable={false}
      width="400px"
      mobileStyle="bottom"
      maskClosable={false}
    >
      <div className="flex flex-col gap-2">
        <AppButton
          type={type === "WALKIN" || type === "CONFLICT" ? "primary" : "danger"}
          fill={type === "WALKIN" || type === "CONFLICT" ? "full" : "outlined"}
          onClick={() => handleConfirm(type)}
          disabled={isPending}
        >
          {ConfirmButtonTittle}
        </AppButton>
        <AppButton onClick={onCancel} disabled={isPending}>
          {type === "WALKIN" ? "Not now" : "Go Back"}
        </AppButton>
      </div>
    </AppModal>
  );
};
