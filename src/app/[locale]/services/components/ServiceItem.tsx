import { ServiceItem as IServiceItem } from "src/app/[locale]/services/models/Service";
import Edit from "src/components/icons/Edit";
import { formatDuration } from "src/utilities/dateTime";
import { formatCurrency } from "src/utilities/number";
import { twMerge } from "tailwind-merge";

interface ServiceItemProps {
  className?: string;
  onClick?: () => void;
  service: IServiceItem;
  showEdit?: boolean;
}

const ServiceItem = ({
  className,
  onClick,
  service,
  showEdit = false,
}: ServiceItemProps) => {
  return (
    <div
      className={twMerge(
        "w-full flex justify-between items-center gap-4 group",
        showEdit && "cursor-pointer",
        className
      )}
      onClick={onClick}
    >
      <div
        className="border-l-4 min-h-8 pl-4 flex items-center line-clamp-2"
        style={{
          borderLeftColor: service.color,
        }}
      >
        {service.name}
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right">
          <span className="text-base">{formatCurrency(service.price)}</span>
          <br />
          <span className="text-sm text-neutral-300">
            {formatDuration(service.duration)}
          </span>
        </div>
        {showEdit && (
          <Edit className="text-base !text-neutral-300 group-hover:!text-primary-green-100" />
        )}
      </div>
    </div>
  );
};

export default ServiceItem;
