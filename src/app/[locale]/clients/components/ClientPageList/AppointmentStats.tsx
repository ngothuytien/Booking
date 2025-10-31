import { formatCurrency } from "src/utilities/number";
import { twMerge } from "tailwind-merge";

interface ClientPageListAppointmentStatsProps {
  className?: string;
  total: number;
  finished: number;
  cancellation: number;
  noShow: number;
  revenue: number;
  lastVisit: string;
}

const ClientDetailsAppointmentStats = ({
  className,
  total,
  finished,
  cancellation,
  noShow,
  revenue,
  lastVisit,
}: ClientPageListAppointmentStatsProps) => {
  return (
    <div
      className={twMerge("grid grid-cols-2 lg:grid-cols-4 gap-3", className)}
    >
      <StatItem title="Appointments" value={total} />
      <StatItem title="Paid" value={finished} />
      <StatItem title="Cancellation" value={cancellation} />
      <StatItem title="No show" value={noShow} />
      <StatItem title="Total revenue" value={formatCurrency(revenue)} />
      <StatItem title="Last visit" value={lastVisit} />
    </div>
  );
};

export default ClientDetailsAppointmentStats;

interface StatItemProps {
  title: string;
  value: number | string;
}

const StatItem = ({ title, value }: StatItemProps) => {
  return (
    <div>
      <p className="text-xs text-neutral-300 uppercase font-semibold">
        {title}
      </p>
      <span className="font-bold text-sm">{value}</span>
    </div>
  );
};
