"use client";

import { useRouter } from "next-intl/client";
import ServiceItem from "src/app/[locale]/services/components/ServiceItem";
import { ServiceItem as IServiceItem } from "src/app/[locale]/services/models/Service";
import AppList from "src/components/base/AppList";

interface ServiceListProps {
  services: IServiceItem[];
  canEdit?: boolean;
}

const ServiceList = ({ services, canEdit = true }: ServiceListProps) => {
  const router = useRouter();

  return (
    <AppList
      dataSource={services}
      renderItem={(service) => (
        <AppList.Item className="py-3">
          <ServiceItem
            service={service}
            showEdit={canEdit}
            onClick={() => canEdit && router.push(`/services/${service.id}`)}
          />
        </AppList.Item>
      )}
    ></AppList>
  );
};

export default ServiceList;
