import { StopOutlined } from "@ant-design/icons";
import { FormInstance } from "antd";
import { useRouter } from "next-intl/client";
import { useMemo, useState } from "react";
import { ConsentModal } from "src/app/[locale]/appointment/components/Actions/common/consentModal";
import AppButton from "src/components/base/AppButton";
import AppTypography from "src/components/base/AppTypography";
import useScheduler from "src/hooks/useScheduler";
import { AppointmentStatus } from "src/models/Scheduler";
import { formatCurrency } from "src/utilities/number";
import { twMerge } from "tailwind-merge";

export const MainFooter = ({
  PAGE_TYPE,
  handleCloseMainModal,
  form,
  canEdit,
  hideTotal,
  isPending,
}: {
  PAGE_TYPE: string;
  handleCloseMainModal: () => void;
  form: FormInstance;
  canEdit: boolean;
  hideTotal?: boolean;
  isPending?: boolean;
}) => {
  const [consentModal, setConsentModal] = useState<{
    isOpen: boolean;
    type: "DELETE" | "CANCEL" | "WALKIN" | undefined;
  }>({
    isOpen: false,
    type: undefined,
  });
  const { draftAppointment } = useScheduler();
  const router = useRouter();

  const totalPrice = useMemo(() => {
    if (draftAppointment) {
      const total =
        draftAppointment?.products?.reduce((total, product) => {
          return total + (product?.price || 0);
        }, 0) ?? 0;

      return (
        total -
        (draftAppointment.payment_data?.deposit ?? 0) +
        (draftAppointment.payment_data?.tip ?? 0)
      );
    }
  }, [draftAppointment]);

  return (
    <div>
      {hideTotal ? (
        <div className="flex items-center gap-x-3">
          <div>
            <div>
              <span className="text-sm font-normal uppercase">DEPOSIT:</span>{" "}
              <strong className="text-neutral-100">
                {formatCurrency(draftAppointment?.payment_data?.deposit ?? 0)}
              </strong>
            </div>
            <div>
              <span className="text-sm font-normal uppercase">TIP:</span>{" "}
              <strong className="text-neutral-100">
                {formatCurrency(draftAppointment?.payment_data?.tip ?? 0)}
              </strong>
            </div>
          </div>

          <div className="flex-1 flex flex-col">
            <AppTypography className="ml-auto text-neutral-200 text-[13px]">
              NEED TO PAY
            </AppTypography>
            <AppTypography className="ml-auto font-bold text-neutral-100 text-2xl">
              {formatCurrency(totalPrice || 0)}
            </AppTypography>
          </div>
        </div>
      ) : null}
      <div className="flex flex-col">
        {PAGE_TYPE === "CREATE" && (
          <div className="flex gap-2 mt-3">
            <AppButton
              type="default"
              onClick={() => handleCloseMainModal()}
              className={twMerge(
                "!h-12 !p-0 flex flex-grow items-center justify-center !bg-white"
              )}
              disabled={isPending}
            >
              Discard
            </AppButton>

            <AppButton
              type="primary"
              disabled={!draftAppointment?.products?.length || isPending}
              onClick={() => form.submit()}
              className={twMerge(
                "!h-12 !p-0 flex flex-grow items-center justify-center"
              )}
            >
              Save
            </AppButton>
          </div>
        )}
        {PAGE_TYPE === "VIEW" && (
          <div className="flex gap-2 mt-3">
            {(draftAppointment?.status === AppointmentStatus.BOOKED ||
              draftAppointment?.status === AppointmentStatus.NO_SHOW ||
              draftAppointment?.status === AppointmentStatus.CHECK_IN) && (
              <AppButton
                icon={<StopOutlined className="!text-[16px] !text-red-500" />}
                className={twMerge(
                  "!w-12 !h-12 !p-0 flex items-center justify-center !bg-white"
                )}
                fill="outlined"
                onClick={() => {
                  setConsentModal({ isOpen: true, type: "CANCEL" });
                }}
                disabled={isPending}
              />
            )}

            <AppButton
              fill="outlined"
              onClick={() => {
                setConsentModal({
                  isOpen: true,
                  type: "DELETE",
                });
              }}
              className={twMerge(
                "!w-20 !h-12 !p-0 flex flex-grow items-center justify-center !bg-white"
              )}
              disabled={isPending}
            >
              <div className="text-red-500">Delete</div>
            </AppButton>

            {canEdit ? (
              <AppButton
                type="primary"
                onClick={() => {
                  form.submit();
                }}
                className={twMerge(
                  "!w-20 !h-12 !p-0 flex flex-grow items-center justify-center"
                )}
                disabled={isPending}
              >
                Save
              </AppButton>
            ) : (
              <>
                {(draftAppointment?.status === AppointmentStatus.BOOKED ||
                  AppointmentStatus.NO_SHOW === draftAppointment?.status) && (
                  <AppButton
                    type="primary"
                    className={twMerge(
                      "!w-20 !h-12 !p-0 flex flex-grow items-center justify-center"
                    )}
                    onClick={() => {
                      form.setFieldValue("status", AppointmentStatus.CHECK_IN);
                      form.submit();
                    }}
                    disabled={isPending}
                  >
                    Check-in
                  </AppButton>
                )}
                {draftAppointment?.status === AppointmentStatus.CHECK_IN && (
                  <AppButton
                    type="primary"
                    className={twMerge(
                      "!w-20 !h-12 !p-0 flex flex-grow items-center justify-center"
                    )}
                    onClick={() => {
                      // form.setFieldValue("status", AppointmentStatus.PAID);
                      // form.submit();
                      router.push("/checkout?bookingId=" + draftAppointment.id);
                    }}
                    disabled={isPending}
                  >
                    Check-out
                  </AppButton>
                )}
                {draftAppointment?.status === AppointmentStatus.PAID && (
                  <AppButton
                    type="primary"
                    className={twMerge(
                      "!w-20 !h-12 !p-0 flex flex-grow items-center justify-center"
                    )}
                    onClick={() => {
                      form.setFieldValue("status", AppointmentStatus.PAID);
                      form.submit();
                    }}
                    disabled
                  >
                    Paid
                  </AppButton>
                )}
              </>
            )}
          </div>
        )}
        <ConsentModal
          isOpen={consentModal.isOpen}
          type={consentModal.type}
          onCancel={() => {
            setConsentModal({ isOpen: false, type: undefined });
          }}
          isPending={isPending}
        />
      </div>
    </div>
  );
};
