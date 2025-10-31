"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RcFile } from "antd/lib/upload";
import classNames from "classnames";
import { uniqueId } from "lodash-es";
import { useTranslations } from "next-intl";
import { useRouter } from "next-intl/client";
import { useParams } from "next/navigation";
import { useState } from "react";
import ServiceForm from "src/app/[locale]/services/components/ServiceForm";
import { Service } from "src/app/[locale]/services/models/Service";
import ProductRepository from "src/app/[locale]/services/repositories/ProductRepository";
import {
  transformProductToService,
  transformServiceToProduct,
} from "src/app/[locale]/services/utilities/transformers/betweenProductAndService";
import AppMainLoading from "src/components/AppMainLoading";
import DashboardPageContent from "src/components/DashboardLayout/DashboardPageContent";
import AppButton from "src/components/base/AppButton";
import AppForm from "src/components/base/AppForm";
import useAsyncMemo from "src/hooks/useAsyncMemo";
import useNotification from "src/hooks/useNotification";
import { downloadFileUrlToFile, getBase64 } from "src/utilities/file";
import jsonPatchDiff from "src/utilities/jsonPatchDiff";
import { clearUndefinedProperties } from "src/utilities/object";

// interface ServiceEditPageProps {}

const ServiceEditPage = () => {
  const t = useTranslations();
  const params = useParams();
  const [form] = AppForm.useForm();
  const id = String(params?.id);

  // Handle disable save button
  const [canSave, setCanSave] = useState(false);

  // Handle fetch product
  const { data: productResponse, isLoading } = useQuery({
    queryKey: ["products", id],
    queryFn: () => {
      return ProductRepository.getOne(id).then((res) => {
        return res.json();
      });
    },

    refetchIntervalInBackground: false,
    refetchInterval: false,
    refetchOnWindowFocus: false,
  });

  const service = useAsyncMemo(async () => {
    if (!productResponse?.data) {
      return undefined;
    }

    const result = transformProductToService(productResponse.data);
    if (productResponse.data.image_url) {
      const name = `${uniqueId("image-")}.png`;
      const type = "image/png";
      result.media = [
        {
          uid: uniqueId(),
          name,
          type,
          fileName: name,
          originFileObj: (await downloadFileUrlToFile(
            productResponse.data.image_url,
            name,
            type
          )) as RcFile,
          cropped: true,
        },
      ];
    }

    return result;
  }, [productResponse?.data]);

  // Handle update product
  const router = useRouter();
  const notification = useNotification();
  const queryClient = useQueryClient();

  const updateProductMutation = useMutation({
    mutationKey: ["products", id, "update"],
    mutationFn: async (service: Service) => {
      if (Array.isArray(service.media) && service.media[0]?.originFileObj) {
        service.media = await getBase64(service.media[0].originFileObj);
      }

      return ProductRepository.update(id, {
        operations: jsonPatchDiff(
          clearUndefinedProperties(productResponse?.data ?? {}),
          {
            ...clearUndefinedProperties(transformServiceToProduct(service)),
            image_url: productResponse?.data.image_url,
          },
          [
            ["/image", "/image/data"],
            ["/image_type", "/image/type"],
            ["/is_popular", "/popular"],
            ["/price_type", "/priceType"],
            ["/price_unit", "/priceUnit"],
            ["/duration_in_minutes", "/durationInMinutes"],
            ["/category_id", "/categoryId"],
            ["/party_id", "/partyId"],
          ]
        ),
      });
    },
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["products", id] });
      notification.success({
        message: t("services.notification.updated"),
      });
      router.push("/services");
    },
    onError() {
      notification.error({
        message: t("services.notification.update_failed"),
      });
    },
  });

  const deleteProductMutation = useMutation({
    mutationKey: ["products", id, "delete"],
    mutationFn: async () => {
      return ProductRepository.delete(id);
    },
    onSuccess() {
      notification.success({
        message: t("services.notification.deleted"),
      });
      router.push("/services");
    },
    onError() {
      notification.error({
        message: t("services.notification.delete_failed"),
      });
    },
  });

  if (isLoading) {
    return <AppMainLoading state={true} />;
  }

  return (
    <DashboardPageContent
      title={t("services.edit_title")}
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
          <AppButton.ConfirmDelete
            title={t("services.delete_modal.title")}
            description={t("services.delete_modal.description")}
            className="!bg-white [&:not(:disabled)]:hover:!bg-white sm:!w-45"
            type="danger"
            fill="outlined"
            htmlType="button"
            onConfirm={deleteProductMutation.mutate}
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
      loading={!service}
    >
      {service ? (
        <ServiceForm
          form={form}
          service={service}
          onFinish={updateProductMutation.mutate}
          onValidChange={setCanSave}
        />
      ) : null}
    </DashboardPageContent>
  );
};

export default ServiceEditPage;
