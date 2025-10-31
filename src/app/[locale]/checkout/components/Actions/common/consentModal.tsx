import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next-intl/client";
import { useMemo } from "react";
import useCheckout from "src/app/[locale]/checkout/context/useCheckout";
import CheckoutRepository from "src/app/[locale]/checkout/repositories/CheckoutRepository";
import ReservationRepository from "src/app/[locale]/checkout/repositories/ReservationRepository";
import AppButton from "src/components/base/AppButton";
import AppModal from "src/components/base/AppModal";
import AppTypography from "src/components/base/AppTypography";
import useNotification from "src/hooks/useNotification";

export const ConsentModal = ({
  type,
  isOpen,
  isPending,
  onCancel,
}: {
  type?: "DELETE";
  isOpen: boolean;
  isPending?: boolean;
  onCancel: () => void;
}) => {
  const { checkout, transactionId, resetDetailReservation } = useCheckout();
  const notification = useNotification();
  const queryClient = useQueryClient();
  const router = useRouter();

  const deleteReservationMutation = useMutation({
    mutationKey: ["reservations", checkout?.reservation_id, "delete"],
    mutationFn: async () => {
      return ReservationRepository.delete(checkout?.reservation_id || "");
    },
    async onSuccess() {
      await queryClient.invalidateQueries({ queryKey: ["reservations"] });
      if (transactionId && transactionId != "") {
        deleteTransactionMutation.mutate();
      } else {
        notification.success({
          duration: 3,
          className: "ant-notification-top-disable-hover",
          message: "Delete Appointment Successfully",
        });
      }
      router.push("/checkout");
      onCancel();
      resetDetailReservation();
    },
    onError() {
      notification.error({
        duration: 3,
        className: "ant-notification-top-disable-hover",
        message: "Delete Appointment Failed",
      });
    },
  });

  const deleteTransactionMutation = useMutation({
    mutationFn: async () => {
      return CheckoutRepository.delete(transactionId);
    },
    async onSuccess() {
      notification.success({
        duration: 3,
        className: "ant-notification-top-disable-hover",
        message: "Delete Appointment Successfully",
      });

      if (!checkout?.booking_id) {
        router.push("/checkout");
        onCancel();
        resetDetailReservation();
      }
    },
    onError() {
      notification.error({
        duration: 3,
        className: "ant-notification-top-disable-hover",
        message: "Delete Appointment Failed",
      });
    },
  });

  const handleConfirm = (type?: "DELETE") => {
    switch (type) {
      case "DELETE":
        if (checkout?.booking_id) {
          return deleteReservationMutation.mutate();
        }
        return deleteTransactionMutation.mutate();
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
    }
  }, [type]);

  const ConfirmButtonTittle = useMemo(() => {
    switch (type) {
      case "DELETE":
        return "Delete";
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
          type={"danger"}
          fill={"outlined"}
          onClick={() => handleConfirm(type)}
          disabled={isPending}
        >
          {ConfirmButtonTittle}
        </AppButton>
        <AppButton onClick={onCancel} disabled={isPending}>
          {"Go Back"}
        </AppButton>
      </div>
    </AppModal>
  );
};
