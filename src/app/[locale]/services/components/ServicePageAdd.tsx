"use client";

import { useMutation } from "@tanstack/react-query";
import classNames from "classnames";
import { useTranslations } from "next-intl";
import { useRouter } from "next-intl/client";
import { useState } from "react";
import ServiceForm from "src/app/[locale]/services/components/ServiceForm";
import { Service } from "src/app/[locale]/services/models/Service";
import ProductRepository from "src/app/[locale]/services/repositories/ProductRepository";
import { transformServiceToProduct } from "src/app/[locale]/services/utilities/transformers/betweenProductAndService";
import DashboardPageContent from "src/components/DashboardLayout/DashboardPageContent";
import AppButton from "src/components/base/AppButton";
import AppForm from "src/components/base/AppForm";
import useLocation from "src/hooks/useLocation";
import useNotification from "src/hooks/useNotification";
import usePartyId from "src/hooks/usePartyId";
import { useToggle } from "src/hooks/useToggle";
import { randomColor } from "src/utilities/color";
import { getBase64 } from "src/utilities/file";

interface ServiceAddPageProps {}

const ServiceAddPage = (props: ServiceAddPageProps) => {
  const t = useTranslations();
  const [form] = AppForm.useForm<Service>();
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

  // Handle create product
  const partyId = usePartyId();
  const { currentLocation } = useLocation();
  const router = useRouter();
  const notification = useNotification();
  const createProductMutation = useMutation({
    mutationKey: ["products"],
    mutationFn: async (service: Service) => {
      if (Array.isArray(service.media) && service.media[0]?.originFileObj) {
        service.media = await getBase64(service.media[0].originFileObj);
      }

      if (service.color === undefined) {
        service.color = randomColor();
      }

      if (service.partyId === undefined) {
        service.partyId = partyId;
      }

      if (service.locationId === undefined && currentLocation?.id) {
        service.locationId = currentLocation.id;
      }

      return ProductRepository.create(transformServiceToProduct(service));
    },
    onSuccess(data) {
      notification.success({
        message: t("services.notification.added"),
      });
      if (isBackToList) {
        router.push("/services");
      } else {
        form.resetFields();
      }
    },
    onError() {
      notification.error({
        message: t("services.notification.add_failed"),
      });
    },
  });

  return (
    <DashboardPageContent
      title={t("services.add_title")}
      backTo="/services"
      headerClassName="!min-h-14 justify-center"
      backButton
      pageHeaderStickyOnMobile
      extra={
        <div
          className={classNames(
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
    >
      <ServiceForm
        form={form}
        onFinish={createProductMutation.mutate}
        onValidChange={setCanSave}
      />
    </DashboardPageContent>
  );
};

export default ServiceAddPage;
