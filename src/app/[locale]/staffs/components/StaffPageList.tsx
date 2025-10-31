"use client";

import { PlusOutlined } from "@ant-design/icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Empty } from "antd";
import classNames from "classnames";
import { useTranslations } from "next-intl";
import { useRouter } from "next-intl/client";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import StaffDetails from "src/app/[locale]/staffs/components/StaffDetails";
import useFetchStaffs from "src/app/[locale]/staffs/hooks/useFetchStaffs";
import {
  ServerStaff,
  Staff,
  StaffLeaveBooking,
  StaffWorkingHour,
} from "src/app/[locale]/staffs/models/Staff";
import StaffRepository from "src/app/[locale]/staffs/repositories/StaffRepository";
import { transformStaffToServerStaff } from "src/app/[locale]/staffs/utilities/transformers/betweenStaffAndServerStaff";
import AppMainLoading from "src/components/AppMainLoading";
import DashboardPageContent from "src/components/DashboardLayout/DashboardPageContent";
import AppEmpty from "src/components/base/AppEmpty";
import AppFloatButton from "src/components/base/AppFloatButton";
import { AppInputSearch } from "src/components/base/AppInput";
import DefaultAvatar from "src/components/icons/DefaultAvatar";
import Edit from "src/components/icons/Edit";
import useNotification from "src/hooks/useNotification";
import { useWindowSize } from "src/hooks/useWindowSize";
import jsonPatchDiff from "src/utilities/jsonPatchDiff";
import { clearUndefinedProperties } from "src/utilities/object";
import { normalizeString } from "src/utilities/string";
import { twMerge } from "tailwind-merge";

const VerticalScrollBar = dynamic(
  () =>
    import("@ez-kits/scrollbar-react").then(({ VerticalScrollBar }) => ({
      default: VerticalScrollBar,
    })),
  { ssr: false }
);

interface StaffPageListProps {}

const StaffPageList = (props: StaffPageListProps) => {
  const t = useTranslations();
  const router = useRouter();
  const { width } = useWindowSize();
  const md = width >= 768;
  const staffsContainerRef = useRef<HTMLDivElement>(null);

  // Handle fetch staffs
  const {
    staffs,
    queryState: { isLoading },
  } = useFetchStaffs();

  // Handle search - local search
  const [searchText, setSearchText] = useState("");

  const filteredStaffs = useMemo(() => {
    if (!searchText.length) {
      return staffs;
    }

    return staffs.filter((staff) =>
      normalizeString(staff.name)
        .toLocaleLowerCase()
        .includes(normalizeString(searchText).toLocaleLowerCase())
    );
  }, [staffs, searchText]);

  // Handle select staff
  const [selectedStaffId, setSelectedStaffId] = useState<
    string | number | undefined
  >();

  const selectedStaff = useMemo(() => {
    return filteredStaffs.find(
      (staff) =>
        staff?.id === selectedStaffId || staff?.name === selectedStaffId
    );
  }, [selectedStaffId, filteredStaffs]);

  useEffect(() => {
    filteredStaffs &&
      md &&
      setSelectedStaffId((current) =>
        filteredStaffs.findIndex(({ id }) => current === id) > -1
          ? current
          : filteredStaffs[0]?.id
      );
  }, [staffs]);

  // Handle update staff
  const notification = useNotification();
  const queryClient = useQueryClient();

  const updateStaffMutation = useMutation({
    mutationKey: ["staffs", selectedStaff?.id, "update"],
    mutationFn: async (clientStaff: Staff) => {
      if (!selectedStaff) {
        return;
      }

      const firstStaff = clearUndefinedProperties<ServerStaff>(
        selectedStaff ? transformStaffToServerStaff(selectedStaff) : ({} as any)
      );
      const secondStaff = clearUndefinedProperties(
        transformStaffToServerStaff(clientStaff)
      );

      return StaffRepository.update(selectedStaff?.id, {
        operations: jsonPatchDiff(
          {
            ...firstStaff,
            product_ids: selectedStaff.services,
          },
          {
            ...secondStaff,
            work_hours: clientStaff.workingHours
              ? secondStaff.work_hours
              : firstStaff.work_hours,
            product_ids: clientStaff.services,
            leave_bookings: clientStaff.leaveBookings,
          }
        ),
      });
    },
    onSuccess() {
      queryClient.invalidateQueries({
        queryKey: ["staffs"],
      });
      queryClient.invalidateQueries({
        queryKey: ["products"],
      });
      notification.success({
        message: t("staff.notification.updated"),
      });
    },
    onError() {
      notification.error({
        message: t("staff.notification.update_failed"),
      });
    },
  });

  function updateSelectedStaffWorkingHours(workingHours: StaffWorkingHour[]) {
    if (!selectedStaff) {
      return;
    }

    updateStaffMutation.mutate({
      ...selectedStaff,
      workingHours,
    });
  }

  function updateSelectedStaffServices(services: string[]) {
    if (!selectedStaff) {
      return;
    }

    updateStaffMutation.mutate({
      ...selectedStaff,
      services,
    });
  }

  function updateSelectedStaffBlockLeave(leaveBookings: StaffLeaveBooking[]) {
    if (!selectedStaff) {
      return;
    }

    updateStaffMutation.mutate({
      ...selectedStaff,
      leaveBookings,
    });
  }

  // Handle loading

  if (isLoading) {
    return <AppMainLoading state={true} />;
  }

  return (
    <DashboardPageContent
      title={t("staff.screen_list.title")}
      extra={
        <AppInputSearch
          placeholder={t("staff.screen_list.search_box_placeholder")}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="sm:!w-80"
        />
      }
      loading={updateStaffMutation.isPending}
    >
      <div className="grid grid-cols-3 gap-4 min-h-[calc(100dvh-7.5rem)] sm:-mx-4">
        <div
          ref={staffsContainerRef}
          className={twMerge(
            "col-span-3 md:col-span-1",
            "md:border-r md:border-r-neutral-400 md:pr-4",
            filteredStaffs.length === 0 &&
              "flex flex-wrap items-center justify-center",
            "lg:max-h-[calc(100dvh-7.5rem)] overflow-auto no-scrollbar"
          )}
        >
          <VerticalScrollBar
            container={staffsContainerRef}
            className="w-2 rounded bg-neutral-400"
          />
          {filteredStaffs.length ? (
            filteredStaffs.map((staff) => {
              const staffId = staff.id || staff.name;
              return (
                <div
                  key={staffId}
                  className={classNames(
                    "flex justify-between items-center gap-x-2 p-4 cursor-pointer hover:bg-neutral-500",
                    selectedStaffId === staffId && "!bg-neutral-400"
                  )}
                  onClick={() =>
                    md
                      ? setSelectedStaffId(staffId)
                      : router.push("/staffs/" + staffId)
                  }
                >
                  <div className="flex items-center gap-4 break-all">
                    <DefaultAvatar className="text-4xl" />
                    <span className="text-base font-normal line-clamp-1 text-ellipsis inline-block overflow-hidden">
                      {staff.name}
                    </span>
                  </div>
                  <Edit
                    className="text-base !text-neutral-300 cursor-pointer hover:!text-primary-green-100"
                    onClick={() => router.push("/staffs/" + staffId)}
                  />
                </div>
              );
            })
          ) : (
            <AppEmpty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <span className="text-neutral-200 text-sm w-full">
                  {t("staff.not_found")}
                </span>
              }
              className="w-full"
            />
          )}

          <AppFloatButton
            icon={<PlusOutlined />}
            type="primary"
            shape="circle"
            href="/staffs/add"
            className="!sticky right-8 bottom-10 !ml-auto top-[calc(100%-5rem)]"
          />
        </div>

        <div className="hidden md:block col-span-2">
          {selectedStaff ? (
            <StaffDetails
              staff={selectedStaff}
              onUpdateServices={updateSelectedStaffServices}
              onUpdateWorkingHours={updateSelectedStaffWorkingHours}
              onUpdateBlockLeaves={updateSelectedStaffBlockLeave}
            />
          ) : null}
        </div>
      </div>
    </DashboardPageContent>
  );
};

export default StaffPageList;
