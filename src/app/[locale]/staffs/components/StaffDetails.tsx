"use client";

import dynamic from "next/dynamic";
import { CSSProperties, useRef, useState } from "react";
import BlockLeave from "src/app/[locale]/staffs/components/BlockLeave";
import ServiceSelect from "src/app/[locale]/staffs/components/ServiceSelect";
import WorkingHourSelect from "src/app/[locale]/staffs/components/WorkingHourSelect";
import {
  StaffItem,
  StaffLeaveBooking,
  StaffWorkingHour,
} from "src/app/[locale]/staffs/models/Staff";
import AppTabs, { AppTabPane } from "src/components/base/AppTabs";
import DefaultAvatar from "src/components/icons/DefaultAvatar";
import Email from "src/components/icons/Email";
import PhoneContact from "src/components/icons/PhoneContact";
import { useElementSize } from "src/hooks/useElementSize";
import { twMerge } from "tailwind-merge";

const VerticalScrollBar = dynamic(
  () =>
    import("@ez-kits/scrollbar-react").then(({ VerticalScrollBar }) => ({
      default: VerticalScrollBar,
    })),
  { ssr: false }
);

interface StaffDetailsProps {
  staff: StaffItem;
  onUpdateServices?: (services: string[]) => void;
  onUpdateWorkingHours?: (workingHours: StaffWorkingHour[]) => void;
  onUpdateBlockLeaves?: (leaveBookings: StaffLeaveBooking[]) => void;
}

const StaffDetails = ({
  staff,
  onUpdateServices,
  onUpdateWorkingHours,
  onUpdateBlockLeaves,
}: StaffDetailsProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const detailsContainerRef = useRef<HTMLDivElement>(null);
  const detailsContainerSize = useElementSize(detailsContainerRef);
  const [activeTab, setActiveTab] = useState("services");

  return (
    <div
      ref={containerRef}
      className="pb-5 max-h-[calc(100dvh-7.5rem)] overflow-auto sm:px-3 sm:-mx-3 no-scrollbar"
    >
      <VerticalScrollBar
        container={containerRef}
        startOffset={detailsContainerSize?.height + 39}
        className="w-2 rounded bg-neutral-400"
      />
      <div
        ref={detailsContainerRef}
        className="flex flex-col items-center gap-2 py-5 sticky top-0 z-10 bg-white"
      >
        <DefaultAvatar className="text-7xl mb-3" />
        <h5 className="text-base font-bold text-neutral-100">{staff.name}</h5>
        <div className="flex justify-center gap-5">
          <a
            href={`tel:${staff.phoneNumber}`}
            className="text-neutral-100 text-xs"
          >
            <PhoneContact className="text-neutral-300 text-base align-text-bottom" />
            {staff.phoneNumber}
          </a>
          <a
            href={`mailto:${staff.email}`}
            className="text-neutral-100 text-xs"
          >
            <Email className="text-neutral-300 text-base align-text-bottom" />
            {staff.email}
          </a>
        </div>
      </div>

      <AppTabs
        activeKey={activeTab}
        onChange={setActiveTab}
        className={twMerge(
          "[&>.ant-tabs-nav]:top-[var(--top)] [&>.ant-tabs-nav]:sticky [&>.ant-tabs-nav]:bg-white [&>.ant-tabs-nav]:z-10"
        )}
        style={{ "--top": detailsContainerSize.height + "px" } as CSSProperties}
        centered
        animated={{
          inkBar: true,
          tabPane: false,
        }}
      >
        <AppTabPane tab="Services" key="services">
          <ServiceSelect value={staff.services} onChange={onUpdateServices} />
        </AppTabPane>
        <AppTabPane tab="Working hours" key="working-hours">
          <WorkingHourSelect
            value={staff.workingHours}
            onChange={onUpdateWorkingHours}
          />
        </AppTabPane>

        <AppTabPane tab="Block Leave" key="block-leave">
          <BlockLeave
            value={staff.leaveBookings}
            onChange={onUpdateBlockLeaves}
          />
        </AppTabPane>
      </AppTabs>
    </div>
  );
};

export default StaffDetails;
