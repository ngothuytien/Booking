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
import jsonPatchDiff from "src/utilities/jsonPatchDiff";

interface ServiceCategoryUpdateModalProps {
  open?: boolean;
  onCancel?: () => void;
  onSuccess?: (category: ServiceCategory) => void;
  onDeleteSuccess?: () => void;
  category: ServiceCategory;
}

const ServiceCategoryUpdateModal = ({
  open,
  onCancel,
  category,
  onSuccess,
  onDeleteSuccess,
}: ServiceCategoryUpdateModalProps) => {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const notification = useNotification();
  const partyId = usePartyId();
  const { currentLocation } = useLocation();

  // Handle update category
  const updateCategoryMutation = useMutation({
    mutationKey: ["categories", category.id, "update"],
    mutationFn: (newCategory: ServiceCategory) => {
      return ProductCategoryRepository.update(category.id, {
        operations: jsonPatchDiff(
          transformServiceCategoryToProductCategory(category),
          transformServiceCategoryToProductCategory(newCategory)
        ),
      });
    },
    onSuccess: (_, category) => {
      notification.success({
        message: t("service_category.notification.updated"),
      });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      onSuccess?.(category);
    },
    onError() {
      notification.error({
        message: t("service_category.notification.update_failed"),
      });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationKey: ["categories", category.id, "delete"],
    mutationFn: async () => {
      return ProductCategoryRepository.delete(category.id);
    },
    onSuccess() {
      notification.success({
        message: t("service_category.notification.deleted"),
      });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      onDeleteSuccess?.();
    },
    onError() {
      notification.error({
        message: t("service_category.notification.delete_failed"),
      });
    },
  });

  return (
    <AppModal
      title={<span className="text-2xl line-clamp-1">{category.name}</span>}
      open={open}
      onCancel={onCancel}
      width={400}
      footer={null}
      mobileStyle="bottom"
      destroyOnClose
      centered
    >
      <AppForm
        initialValues={category}
        layout="vertical"
        onFinish={updateCategoryMutation.mutate}
      >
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
          <AppButton.ConfirmDelete
            title={t("services.delete_modal.title")}
            description={t("service_category.delete_modal.description")}
            type="danger"
            fill="outlined"
            onConfirm={() => deleteCategoryMutation.mutate()}
            mask={false}
            block
          >
            {t("actions.delete")}
          </AppButton.ConfirmDelete>
          <AppButton htmlType="submit" type="primary" block>
            {t("actions.save")}
          </AppButton>
        </div>
      </AppForm>
    </AppModal>
  );
};

export default ServiceCategoryUpdateModal;
