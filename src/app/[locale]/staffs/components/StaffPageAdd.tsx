"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useRouter } from "next-intl/client";
import { useState } from "react";
import StaffForm from "src/app/[locale]/staffs/components/StaffForm";
import { Staff } from "src/app/[locale]/staffs/models/Staff";
import StaffRepository from "src/app/[locale]/staffs/repositories/StaffRepository";
import { transformStaffToServerStaff } from "src/app/[locale]/staffs/utilities/transformers/betweenStaffAndServerStaff";
import DashboardPageContent from "src/components/DashboardLayout/DashboardPageContent";
import AppButton from "src/components/base/AppButton";
import AppForm from "src/components/base/AppForm";
import useLocation from "src/hooks/useLocation";
import useNotification from "src/hooks/useNotification";
import usePartyId from "src/hooks/usePartyId";
import { useToggle } from "src/hooks/useToggle";
import { twMerge } from "tailwind-merge";

interface StaffPageAddProps {}

const StaffPageAdd = (props: StaffPageAddProps) => {
  const t = useTranslations();
  const [form] = AppForm.useForm<Staff>();
  const { state: isBackToList, on: backToList, off: stay } = useToggle();

  // Handle save button
  const [canSave, setCanSave] = useState(false);

  function save() {
    backToList();
    form.submit();
  }

  function saveAndAddNew() {
    stay();
    form.submit();
  }

  // Handle save staff
  const router = useRouter();
  const partyId = usePartyId();
  const { currentLocation } = useLocation();
  const notification = useNotification();
  const queryClient = useQueryClient();

  const addStaffMutation = useMutation({
    mutationKey: ["staffs"],
    mutationFn: (staff: Staff) => {
      if (staff.partyId === undefined) {
        staff.partyId = partyId;
      }

      if (staff.locationId === undefined && currentLocation?.id) {
        staff.locationId = currentLocation.id;
      }

      const serverStaff = transformStaffToServerStaff(staff);
      return StaffRepository.create({
        ...serverStaff,
        product_ids: Object.keys(serverStaff.product_ids),
      });
    },
    onSuccess() {
      notification.success({
        message: t("staff.notification.added"),
      });
      queryClient.invalidateQueries({ queryKey: ["staffs"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      if (isBackToList) {
        router.push("/staffs");
      } else {
        form.resetFields();
      }
    },
    onError() {
      notification.error({
        message: t("staff.notification.add_failed"),
      });
    },
  });

  return (
    <DashboardPageContent
      title={t("staff.add_title")}
      backTo="/staffs"
      headerClassName="!min-h-14 justify-center"
      extra={
        <div
          className={twMerge(
            "bg-white grid grid-cols-1 xs:grid-cols-2 gap-2",
            "fixed z-10 bottom-0 left-0 w-screen py-3 px-4",
            "sm:relative sm:bottom-auto sm:left-auto sm:w-auto",
            "sm:bg-transparent sm:px-0 sm:py-4"
          )}
        >
          <AppButton
            className="!bg-white"
            onClick={saveAndAddNew}
            disabled={!canSave}
            block
          >
            {t("actions.save_add_new")}
          </AppButton>
          <AppButton type="primary" onClick={save} disabled={!canSave} block>
            {t("actions.save")}
          </AppButton>
        </div>
      }
      className="pb-[132px] xs:pb-[76px] sm:pb-4"
      backButton
      pageHeaderStickyOnMobile
    >
      <StaffForm
        form={form}
        className="-mx-4 sm:-mx-8 sm:min-h-[calc(100vh-116px)]"
        onValidChange={setCanSave}
        onSubmit={addStaffMutation.mutate}
      />
    </DashboardPageContent>
  );
};

export default StaffPageAdd;
