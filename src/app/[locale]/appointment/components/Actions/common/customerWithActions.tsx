import {
  CloseOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { FormInstance } from "antd";
import { useState } from "react";
import { ShowAndNoShowModal } from "src/app/[locale]/appointment/components/Actions/common/showModal";
import { transformReservationToServerReservation } from "src/app/[locale]/appointment/transformers/betweenReservationAndServerReservation";
import AppAvatar from "src/components/base/AppAvatar";
import { AppFormItem } from "src/components/base/AppForm";
import AppTypography from "src/components/base/AppTypography";
import UserFilled from "src/components/icons/UserFilled";
import useScheduler from "src/hooks/useScheduler";
import { AppointmentStatus } from "src/models/Scheduler";
import { formatUKPhoneNumber } from "src/utilities/number";

export const CustomerWithActions = ({
  PAGE_TYPE,
  canEdit,
  handleOpenClientDrawer,
  form,
}: {
  PAGE_TYPE: string;
  canEdit: boolean;
  handleOpenClientDrawer: () => void;
  form: FormInstance;
}) => {
  const [showModal, setShowModal] = useState({ isOpen: false, type: "" });
  const { draftAppointment } = useScheduler();

  return (
    <>
      <AppFormItem
        shouldUpdate={(prevValues, curValues) => {
          return prevValues.customer !== curValues.customer;
        }}
      >
        {({ getFieldValue, setFieldValue, validateFields }) => {
          const customer = getFieldValue("customer");

          return customer?.phone ? (
            <div className="bg-white rounded-lg shadow-lg">
              <div className="px-5 py-4 w-full flex align-middle items-center gap-3">
                <AppAvatar
                  icon={<UserFilled className="!text-neutral-300" />}
                  className="!bg-neutral-400"
                />
                <div className="flex flex-col">
                  <AppTypography>{customer?.name}</AppTypography>
                  <AppTypography className="text-gray-400">
                    {formatUKPhoneNumber(customer?.phone)}
                  </AppTypography>
                </div>
                {(PAGE_TYPE !== "VIEW" || canEdit) && (
                  <CloseOutlined
                    className="cursor-pointer ml-auto"
                    onClick={() => {
                      setFieldValue("customer", null);
                      validateFields(["customer"]);
                    }}
                  />
                )}
                {PAGE_TYPE === "VIEW" &&
                  !canEdit &&
                  draftAppointment?.status === AppointmentStatus.BOOKED && (
                    <EyeOutlined
                      className="cursor-pointer ml-auto"
                      onClick={() =>
                        setShowModal({
                          isOpen: true,
                          type: AppointmentStatus.NO_SHOW,
                        })
                      }
                    />
                  )}
                {PAGE_TYPE === "VIEW" &&
                  !canEdit &&
                  draftAppointment?.status === AppointmentStatus.NO_SHOW && (
                    <EyeInvisibleOutlined
                      className="cursor-pointer ml-auto"
                      onClick={() =>
                        setShowModal({ isOpen: true, type: "SHOW" })
                      }
                    />
                  )}
              </div>
            </div>
          ) : (
            <>
              {PAGE_TYPE === "CREATE" ? (
                <>
                  <div
                    className="bg-neutral-500 border-[1px] border-dotted border-neutral-300 rounded-lg cursor-pointer"
                    onClick={handleOpenClientDrawer}
                  >
                    <div className="px-5 py-4 w-full flex align-middle items-center gap-2">
                      <AppAvatar
                        icon={<UserFilled className="!text-neutral-300" />}
                        className="!bg-neutral-400"
                      />
                      <AppTypography className="text-gray-400 w-1/2">
                        Select a client or leave empty for walk-in
                      </AppTypography>
                      <div className="flex-1 text-right">
                        <PlusOutlined />
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {!canEdit ? (
                    <>
                      <div className="bg-white rounded-lg shadow-lg">
                        <div className="px-5 py-4 w-full flex align-middle items-center gap-2">
                          <AppAvatar
                            icon={<UserFilled className="!text-neutral-300" />}
                            className="!bg-neutral-400"
                          />
                          <div className="flex flex-col">
                            <AppTypography>Walk-in Client</AppTypography>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div
                        className="bg-white border-[1px] border-dotted border-neutral-300 rounded-lg cursor-pointer h-18"
                        onClick={handleOpenClientDrawer}
                      >
                        <div className="px-5 py-4 w-full flex align-middle items-center gap-2">
                          <AppAvatar
                            icon={<UserFilled className="!text-neutral-300" />}
                            className="!bg-neutral-400"
                          />
                          <AppTypography className="text-gray-400 w-1/2">
                            Select a client or leave empty for walk-in
                          </AppTypography>
                          <div className="flex-1 text-right">
                            <PlusOutlined />
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}
            </>
          );
        }}
      </AppFormItem>

      <ShowAndNoShowModal
        isOpen={showModal.isOpen}
        type={showModal.type}
        onCancel={() => {
          setShowModal({ isOpen: false, type: "" });
        }}
        frmValue={transformReservationToServerReservation(
          form.getFieldsValue()
        )}
      />
    </>
  );
};
