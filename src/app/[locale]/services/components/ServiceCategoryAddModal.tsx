"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { ServiceCategory } from "src/app/[locale]/services/models/Service";
import ProductCategoryRepository from "src/app/[locale]/services/repositories/ProductCategoryRepository";
import { transformServiceCategoryToProductCategory } from "src/app/[locale]/services/utilities/transformers/betweenProductCategoryAndServiceCategory";
import AppButton from "src/components/base/AppButton";
import AppForm, { AppFormItem } from "src/components/base/AppForm";
import AppInput from "src/components/base/AppInput";
import AppModal from "src/components/base/AppModal";
import useLocation from "src/hooks/useLocation";
import useNotification from "src/hooks/useNotification";
import usePartyId from "src/hooks/usePartyId";

interface ServiceCategoryAddModalProps {
  open?: boolean;
  onCancel?: () => void;
  onSuccess?: () => void;
}

const ServiceCategoryAddModal = ({
  open,
  onCancel,
  onSuccess,
}: ServiceCategoryAddModalProps) => {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const notification = useNotification();
  const partyId = usePartyId();
  const { currentLocation } = useLocation();

  const addCategoryMutation = useMutation({
    mutationKey: ["categories"],
    mutationFn: (category: ServiceCategory) => {
      if (category.partyId === undefined && partyId) {
        category.partyId = partyId;
      }

      return ProductCategoryRepository.create(
        transformServiceCategoryToProductCategory(category)
      );
    },
    onSuccess: () => {
      notification.success({
        message: t("service_category.notification.added"),
      });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      onSuccess?.();
    },
    onError: () => {
      notification.error({
        message: t("service_category.notification.add_failed"),
      });
    },
  });

  return (
    <AppModal
      title={
        <span className="text-2xl">
          {t("services.screen_list.add_category")}
        </span>
      }
      open={open}
      onCancel={onCancel}
      width={400}
      footer={null}
      mobileStyle="bottom"
      destroyOnClose
      centered
    >
      <AppForm layout="vertical" onFinish={addCategoryMutation.mutate}>
        <AppFormItem name="id" hidden />
        <AppFormItem name="partyId" initialValue={partyId} hidden />
        <AppFormItem
          name="locationId"
          initialValue={currentLocation?.id}
          hidden
        />
        <AppFormItem
          name="name"
          label={t("service_category.fields.name.title")}
          rules={[{ required: true }]}
        >
          <AppInput
            placeholder={t("service_category.fields.name.placeholder")}
            className="font-bold text-base"
            maxLength={30}
            showCount
          />
        </AppFormItem>
        <div className="grid grid-cols-2 gap-2 mt-7 mb-4">
          <AppButton htmlType="button" type="default" onClick={onCancel} block>
            {t("actions.cancel")}
          </AppButton>
          <AppButton htmlType="submit" type="primary" block>
            {t("actions.save")}
          </AppButton>
        </div>
      </AppForm>
    </AppModal>
  );
};

export default ServiceCategoryAddModal;
