"use client";

import SchedulerDayView from "src/app/[locale]/appointment/components/SchedulerDayView";
import { SchedulerFloatButton } from "src/app/[locale]/appointment/components/SchedulerFloatButton";
import SchedulerMonthView from "src/app/[locale]/appointment/components/SchedulerMonthView";
import SchedulerWeekView from "src/app/[locale]/appointment/components/SchedulerWeekView";
import useScheduler from "src/hooks/useScheduler";
import { PickerType } from "src/models/Scheduler";

const SchedulerContent = () => {
  const { type } = useScheduler();
  return (
    <div className="scheduler-content">
      {type === PickerType.DATE && <SchedulerDayView />}
      {type === PickerType.WEEK && <SchedulerWeekView />}
      {type === PickerType.MONTH && <SchedulerMonthView />}
      <SchedulerFloatButton />
    </div>
  );
};

export default SchedulerContent;
