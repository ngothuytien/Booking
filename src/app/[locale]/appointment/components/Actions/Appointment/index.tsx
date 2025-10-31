import dayjs from "dayjs";
import { useState } from "react";
import { ClientDrawer } from "src/app/[locale]/appointment/components/Actions/Appointment/drawer/ClientDrawer";
import { MainDrawer } from "src/app/[locale]/appointment/components/Actions/Appointment/drawer/MainDrawer";
import { ServiceDrawer } from "src/app/[locale]/appointment/components/Actions/Appointment/drawer/ServiceDrawer";
import { AppFormProvider } from "src/components/base/AppForm";
import { v4 } from "uuid";

export const DetailAppointment = ({ open }: { open: boolean }) => {
  const [isClientDrawerOpen, setClientDrawerOpen] = useState(false);
  const [serviceDrawerState, setServiceState] = useState<{
    isOpen: boolean;
    index?: number;
  }>({ isOpen: false, index: undefined });

  return (
    <AppFormProvider
      onFormFinish={(name, { values, forms }) => {
        if (name === "customerForm") {
          const { mainForm } = forms;
          if (values?.services) {
            const servicesFromClient = values?.services?.products?.map(
              (product: any) => {
                return {
                  startTime: `${dayjs(product?.start_time).format(
                    "HH"
                  )}:${dayjs(product?.start_time).format("mm")}`,
                  endTime: `${dayjs(product?.end_time).format("HH")}:${dayjs(
                    product?.end_time
                  ).format("mm")}`,
                  requestedByClient: product?.request_by_client,
                  service: {
                    id: product?.id,
                    name: product?.name,
                    color: product?.color,
                    duration: product?.duration_in_minutes,
                    price: product?.price,
                    staff_name: product?.staff_name,
                    staff_id: product?.staff_id,
                    priceType: product?.price_type,
                    priceUnit: product?.price_unit,
                  },
                  staff: product?.staff_name || "Anyone",
                  fullStaff: {
                    id: product?.staff_id,
                    name: product?.staff_name,
                  },
                  ref: product.ref || v4(),
                };
              }
            );

            mainForm.setFieldValue("services", servicesFromClient);
            mainForm.validateFields(["services"]);
          }
          mainForm.setFieldValue("customer", { ...values.customer });
          mainForm.validateFields(["customer"]);
        }
        if (name === "serviceForm") {
          const { mainForm } = forms;
          const selectedService = values;

          const currentServices = mainForm.getFieldValue("services") || [];

          let listServices: any[];

          // // When user edit added service => update the old service = new one
          if (selectedService?.replaceIndex !== undefined) {
            listServices = currentServices.map((item: any, index: number) =>
              index === selectedService.replaceIndex
                ? {
                    ...selectedService,
                    ref: v4(),
                  }
                : item
            );
          } else {
            listServices = [
              ...currentServices,
              {
                ...selectedService,
                ref: v4(),
              },
            ];
          }

          // sort alphabetical by service name
          const sortServices = listServices.sort(
            (a, b) => a.start_time - b.start_time
          );

          mainForm.setFieldValue("services", sortServices);
          mainForm.validateFields(["services"]);
        }
      }}
    >
      <MainDrawer
        isDrawerOpen={open}
        openClientDrawer={(value) => setClientDrawerOpen(value)}
        openServiceDrawer={(index) => setServiceState({ isOpen: true, index })}
      />

      <ClientDrawer
        isClientDrawerOpen={isClientDrawerOpen}
        closeClientDrawer={(value) => setClientDrawerOpen(value)}
      />
      <ServiceDrawer
        isServiceDrawerOpen={serviceDrawerState?.isOpen}
        serviceIndex={serviceDrawerState?.index}
        // updateServiceItem={updateServiceItem}
        closeServiceDrawer={() =>
          setServiceState({ isOpen: false, index: undefined })
        }
      />
    </AppFormProvider>
  );
};
