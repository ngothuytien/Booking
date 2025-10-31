import { QuestionCircleOutlined } from "@ant-design/icons";
import { Grid } from "antd";
import { capitalize } from "lodash-es";
import {
  getAppointmentStatusColor,
  getAppointmentStatusText,
} from "src/app/[locale]/appointment/utilities/status";
import AppPopover from "src/components/base/AppPopover";
import { AppointmentStatus } from "src/models/Scheduler";

interface AppointmentStatisticProps {
  total: number;
  served: number;
}

const statuses: AppointmentStatus[] = [
  AppointmentStatus.BOOKED,
  AppointmentStatus.CHECK_IN,
  AppointmentStatus.PAID,
  AppointmentStatus.NO_SHOW,
];

const statusDom = (
  <div className="grid grid-cols-2 gap-x-5 gap-y-[6px] px-4 py-1 rounded-lg border border-neutral-400">
    {statuses.map((status) => (
      <div key={status} className="flex items-center">
        <span
          className="w-3 h-3 rounded-full inline-block mr-1"
          style={{
            backgroundColor: getAppointmentStatusColor(status),
          }}
        />
        <span className="text-2xs !leading-[11px]">
          {capitalize(getAppointmentStatusText(status))}
        </span>
      </div>
    ))}
  </div>
);

const AppointmentStatistic = ({ total, served }: AppointmentStatisticProps) => {
  const { xl } = Grid.useBreakpoint();

  const statisticDom = (
    <div className="flex gap-x-[2px]">
      <div className="flex flex-col items-center py-1 px-4 rounded bg-neutral-500 min-w-14">
        <span className="text-sm text-primary-green-100 font-bold ">
          {total}
        </span>
        <span className="text-xs text-neutral-300 font-normal">Total</span>
      </div>
      <div className="flex flex-col items-center py-1 px-4 rounded bg-neutral-500 min-w-14">
        <span className="text-sm text-neutral-100 font-bold ">{served}</span>
        <span className="text-xs text-neutral-300 font-normal">Served</span>
      </div>
    </div>
  );

  if (xl) {
    return (
      <div className="flex gap-x-4">
        {statusDom}
        {statisticDom}
      </div>
    );
  }

  return (
    <AppPopover
      content={
        <div className="flex flex-col gap-y-2 items-center p-1">
          {statisticDom}
          {statusDom}
        </div>
      }
    >
      <QuestionCircleOutlined className="!text-neutral-300 text-2xl cursor-pointer" />
    </AppPopover>
  );
};

export default AppointmentStatistic;
