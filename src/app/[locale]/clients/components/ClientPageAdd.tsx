"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ClientForm from "src/app/[locale]/clients/components/ClientForm";
import { LocalClient } from "src/app/[locale]/clients/models/Client";
import ClientRepository from "src/app/[locale]/clients/repositories/ClientRepository";
import { transformLocalClientToServerClient } from "src/app/[locale]/clients/utilities/transformers/betweenLocalClientAndServerClient";
import DashboardPageContent from "src/components/DashboardLayout/DashboardPageContent";
import AppButton from "src/components/base/AppButton";
import AppForm from "src/components/base/AppForm";
import useNotification from "src/hooks/useNotification";
import { useToggle } from "src/hooks/useToggle";
import { twMerge } from "tailwind-merge";

interface ClientPageAddProps {}

const ClientPageAdd = (props: ClientPageAddProps) => {
  const t = useTranslations();

  const [form] = AppForm.useForm<LocalClient>();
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
  const notification = useNotification();

  const addClientMutation = useMutation({
    mutationKey: ["clients"],
    mutationFn: (client: LocalClient) => {
      if (!client.email) {
        client.email = undefined;
      }

      return ClientRepository.create(
        transformLocalClientToServerClient(client)
      );
    },
    onSuccess() {
      notification.success({
        message: t("client.notification.added"),
      });
      if (isBackToList) {
        router.push("/clients");
      } else {
        form.resetFields();
      }
    },
    onError() {
      notification.error({
        message: t("client.notification.add_failed"),
      });
    },
  });
  return (
    <DashboardPageContent
      title={t("client.add_title")}
      backTo="/clients"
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
      <ClientForm
        form={form}
        className="-mx-4 sm:-mx-8 sm:min-h-[calc(100vh-116px)]"
        onValidChange={setCanSave}
        onSubmit={addClientMutation.mutate}
      />
    </DashboardPageContent>
  );
};

export default ClientPageAdd;
