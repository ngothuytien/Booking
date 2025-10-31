"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useRouter } from "next-intl/client";
import { useParams } from "next/navigation";
import { useState } from "react";
import StaffForm from "src/app/[locale]/staffs/components/StaffForm";
import { ServerStaff, Staff } from "src/app/[locale]/staffs/models/Staff";
import StaffRepository from "src/app/[locale]/staffs/repositories/StaffRepository";
import {
  transformServerStaffToStaff,
  transformStaffToServerStaff,
} from "src/app/[locale]/staffs/utilities/transformers/betweenStaffAndServerStaff";
import AppMainLoading from "src/components/AppMainLoading";
import DashboardPageContent from "src/components/DashboardLayout/DashboardPageContent";
import AppButton from "src/components/base/AppButton";
import AppForm from "src/components/base/AppForm";
import useNotification from "src/hooks/useNotification";
import jsonPatchDiff from "src/utilities/jsonPatchDiff";
import { clearUndefinedProperties } from "src/utilities/object";
import { twMerge } from "tailwind-merge";

interface StaffPageEditProps {}

const StaffPageEdit = (props: StaffPageEditProps) => {
  const t = useTranslations();
  const params = useParams();
  const [form] = AppForm.useForm<Staff>();
  const id = String(params?.id);

  // Handle disable save button
  const [canSave, setCanSave] = useState(false);

  // Handle fetch staff
  const { data: staff, isLoading } = useQuery({
    queryKey: ["staffs", id],
    queryFn: () => {
      return StaffRepository.getOne(id)
        .then((res) => {
          return res.json();
        })
        .then(({ data }) => data);
    },

    refetchIntervalInBackground: false,
    refetchInterval: false,
    refetchOnWindowFocus: false,
  });

  // Handle update staff
  const router = useRouter();
  const notification = useNotification();
  const queryClient = useQueryClient();

  const updateStaffMutation = useMutation({
    mutationKey: ["staffs", id, "update"],
    mutationFn: async (clientStaff: Staff) => {
      const firstStaff = clearUndefinedProperties<ServerStaff>(
        staff ?? ({} as any)
      );
      const secondStaff = clearUndefinedProperties(
        transformStaffToServerStaff(clientStaff)
      );

      const workHours = clientStaff.workingHours
        ? secondStaff.work_hours
        : firstStaff.work_hours;

      return StaffRepository.update(id, {
        operations: jsonPatchDiff(firstStaff, {
          ...secondStaff,
          ...(workHours !== undefined
            ? {
                work_hours: workHours,
              }
            : {}),
          image_url: staff?.image_url,
          product_ids: clientStaff.services,
        }),
      });
    },
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["staffs", id] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      notification.success({
        message: t("staff.notification.updated"),
      });
      router.push("/staffs");
    },
    onError(error) {
      console.log(error);
      notification.error({
        message: t("staff.notification.update_failed"),
      });
    },
  });

  const deleteStaffMutation = useMutation({
    mutationKey: ["staffs", id, "delete"],
    mutationFn: async () => {
      return StaffRepository.delete(id);
    },
    onSuccess() {
      notification.success({
        message: t("staff.notification.deleted"),
      });
      router.push("/staffs");
    },
    onError() {
      notification.error({
        message: t("staff.notification.delete_failed"),
      });
    },
  });

  if (isLoading) {
    return <AppMainLoading state={true} />;
  }

  return (
    <DashboardPageContent
      title={t("staff.edit_title")}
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
          <AppButton.ConfirmDelete
            title={t("staff.delete_modal.title")}
            description={t("staff.delete_modal.description", {
              name: staff?.name,
            })}
            className="!bg-white [&:not(:disabled)]:hover:!bg-white sm:!w-42"
            type="danger"
            fill="outlined"
            htmlType="button"
            onConfirm={deleteStaffMutation.mutate}
            block
          >
            {t("actions.delete")}
          </AppButton.ConfirmDelete>
          <AppButton
            type="primary"
            htmlType="button"
            onClick={form.submit}
            disabled={!canSave}
            block
          >
            {t("actions.save")}
          </AppButton>
        </div>
      }
      className="pb-[132px] xs:pb-[76px] sm:pb-4"
      backButton
      pageHeaderStickyOnMobile
    >
      {staff && (
        <StaffForm
          form={form}
          staff={transformServerStaffToStaff(staff)}
          className="-mx-4 sm:-mx-8 sm:min-h-[calc(100vh-116px)]"
          onValidChange={setCanSave}
          onSubmit={updateStaffMutation.mutate}
        />
      )}
    </DashboardPageContent>
  );
};

export default StaffPageEdit;
