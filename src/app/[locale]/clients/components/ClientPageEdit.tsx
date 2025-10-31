"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useRouter } from "next-intl/client";
import { useParams } from "next/navigation";
import { useState } from "react";
import ClientForm from "src/app/[locale]/clients/components/ClientForm";
import {
  LocalClient,
  LocalClientWithDetails,
  ServerClientWithDetails,
} from "src/app/[locale]/clients/models/Client";
import ClientRepository from "src/app/[locale]/clients/repositories/ClientRepository";
import { transformLocalClientToServerClient } from "src/app/[locale]/clients/utilities/transformers/betweenLocalClientAndServerClient";
import { transformServerClientDetailsToLocalClientDetails } from "src/app/[locale]/clients/utilities/transformers/betweenLocalClientDetailsAndServerClientWithDetails";
import AppMainLoading from "src/components/AppMainLoading";
import DashboardPageContent from "src/components/DashboardLayout/DashboardPageContent";
import AppButton from "src/components/base/AppButton";
import AppForm from "src/components/base/AppForm";
import useLocation from "src/hooks/useLocation";
import useNotification from "src/hooks/useNotification";
import usePartyId from "src/hooks/usePartyId";
import jsonPatchDiff from "src/utilities/jsonPatchDiff";
import { clearUndefinedProperties } from "src/utilities/object";
import { twMerge } from "tailwind-merge";

const ClientPageEdit = () => {
  const t = useTranslations();
  const params = useParams();
  const [form] = AppForm.useForm<LocalClient>();
  const id = String(params?.id);

  // Handle disable save button
  const [canSave, setCanSave] = useState(false);

  // Handle fetch client
  const partyId = usePartyId();
  const { currentLocation } = useLocation();
  const { data: client, isLoading } = useQuery({
    queryKey: ["clients", id, currentLocation?.id, partyId],
    enabled: !!id && !!currentLocation?.id && !!partyId,
    queryFn: () => {
      return ClientRepository.getOne(id, currentLocation!.id, partyId!)
        .then((res) => {
          return res.json();
        })
        .then(({ data }) =>
          transformServerClientDetailsToLocalClientDetails(data)
        );
    },

    refetchIntervalInBackground: false,
    refetchInterval: false,
    refetchOnWindowFocus: false,
  });

  // Handle update client
  const router = useRouter();
  const notification = useNotification();
  const queryClient = useQueryClient();

  const updateClientMutation = useMutation({
    mutationKey: ["clients", id, "update"],
    mutationFn: async (formValues: LocalClientWithDetails) => {
      if (!client) {
        return;
      }

      const firstClient = clearUndefinedProperties<ServerClientWithDetails>(
        transformLocalClientToServerClient(client)
      );

      delete firstClient.reservations;

      const secondClient = clearUndefinedProperties(
        transformLocalClientToServerClient(formValues)
      );

      return ClientRepository.update(id, {
        operations: jsonPatchDiff(firstClient, secondClient),
      });
    },
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["clients", id] });
      notification.success({
        message: t("client.notification.updated"),
      });
      router.push("/clients");
    },
    onError() {
      notification.error({
        message: t("client.notification.update_failed"),
      });
    },
  });

  const deleteClientMutation = useMutation({
    mutationKey: ["clients", id, "delete"],
    mutationFn: async () => {
      return ClientRepository.delete(id);
    },
    onSuccess() {
      notification.success({
        message: t("client.notification.deleted"),
      });
      router.push("/clients");
    },
    onError() {
      notification.error({
        message: t("client.notification.delete_failed"),
      });
    },
  });

  if (isLoading) {
    return <AppMainLoading state={true} />;
  }

  return (
    <DashboardPageContent
      title={t("client.edit_title")}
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
          <AppButton.ConfirmDelete
            title={t("client.delete_modal.title")}
            description={t("client.delete_modal.description", {
              name: client?.fullName,
            })}
            className="!bg-white [&:not(:disabled)]:hover:!bg-white sm:!w-42"
            type="danger"
            fill="outlined"
            htmlType="button"
            onConfirm={deleteClientMutation.mutate}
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
      {client && (
        <ClientForm
          form={form}
          client={client}
          className="-mx-4 sm:-mx-8 sm:min-h-[calc(100vh-116px)]"
          onValidChange={setCanSave}
          onSubmit={updateClientMutation.mutate}
        />
      )}
    </DashboardPageContent>
  );
};

export default ClientPageEdit;
