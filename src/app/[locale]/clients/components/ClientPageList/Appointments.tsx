"use client";

import { EyeInvisibleOutlined, StopOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { Empty } from "antd";
import dayjs from "dayjs";
import {} from "lodash-es";
import { useTranslations } from "next-intl";
import { useRouter } from "next-intl/client";
import { useMemo, useRef, useState } from "react";
import ReviewModal from "src/app/[locale]/clients/components/ClientPageList/ReviewModal";
import {
  ClientReservation,
  ClientReview,
} from "src/app/[locale]/clients/models/Client";
import ReviewRepository from "src/app/[locale]/clients/repositories/ReviewRepository";
import AppEmpty from "src/components/base/AppEmpty";
import AppTabs, { AppTabPane } from "src/components/base/AppTabs";
import ConfirmModal, { ConfirmRef } from "src/components/base/ConfirmModal";
import MsgOutlined from "src/components/icons/MsgOutlined";
import { useToggle } from "src/hooks/useToggle";
import { AppointmentStatus } from "src/models/Scheduler";
import { formatDuration } from "src/utilities/dateTime";
import { formatCurrency } from "src/utilities/number";

interface ClientDetailsAppointmentsProps {
  reservations: ClientReservation[];
}

const ClientDetailsAppointments = ({
  reservations,
}: ClientDetailsAppointmentsProps) => {
  const t = useTranslations();
  const [selectedReservation, setSelectedReservation] =
    useState<ClientReservation>();
  const [reviews, seReviews] = useState<ClientReview[]>();

  const upcomingReservations = useMemo(() => {
    const currentTime = dayjs().valueOf();
    return reservations
      .filter((reservation) => {
        return (
          reservation.start_time >= currentTime &&
          ![
            AppointmentStatus.CANCELLED,
            AppointmentStatus.DRAFT,
            AppointmentStatus.PENDING,
          ].includes(reservation.status)
        );
      })
      .sort((a, b) => a.start_time - b.start_time);
  }, [reservations]);

  const pastReservations = useMemo(() => {
    const currentTime = dayjs().valueOf();
    return reservations
      .filter((reservation) => {
        return (
          reservation.start_time < currentTime &&
          ![AppointmentStatus.DRAFT, AppointmentStatus.PENDING].includes(
            reservation.status
          )
        );
      })
      .sort((a, b) => b.start_time - a.start_time);
  }, [reservations]);

  // Handle actions
  const router = useRouter();
  const confirmModalRef = useRef<ConfirmRef>(null);

  // Handle show review modal
  const {
    state: reviewModalOpened,
    on: openReviewModal,
    off: closeReviewModal,
  } = useToggle();

  const handleView = (reservation: ClientReservation) => {
    router.push("/appointment?viewAppointmentId=" + reservation.id);
  };

  const handleRedo = (reservation: ClientReservation) => {
    const firstItem = reservation.items[0];
    confirmModalRef.current?.open({
      confirmStyle: {
        type: "primary",
        fill: "full",
      },
      confirmText: "Yes",
      cancelText: "Choose Service Manually",
      title: (
        <h4 className="text-lg text-neutral-100 font-bold">
          Redo last booked appointment ?
        </h4>
      ),
      description: (
        <div className="flex flex-col gap-y-[6px] items-center mt-8">
          <strong className="text-sm text-neutral-100 font-bold">
            {firstItem.product_name}
          </strong>
          <p className="text-sm">
            <span className="text-neutral-300 font-normal">
              {formatDuration(firstItem.duration_in_minutes)} -{" "}
            </span>
            <span className="text-neutral-100 font-bold">
              {formatCurrency(firstItem.price)}
            </span>
          </p>
          <p className="text-sm">
            <span className="text-neutral-300 font-normal">Staffer: </span>
            <span className="text-neutral-100 font-bold">
              {firstItem.staff_name || "Anyone"}
            </span>
          </p>
        </div>
      ),
      onConfirm: () => {
        router.push("/appointment?redoAppointmentId=" + reservation.id);
      },
      onCancel: () => {
        router.push(
          "/appointment?chooseServicesManually=true&redoAppointmentId=" +
            reservation.id
        );
      },
    });
  };

  const handleViewReview = (
    reservation: ClientReservation,
    reviews: ClientReview[]
  ) => {
    setSelectedReservation(reservation);
    seReviews(reviews);
    openReviewModal();
  };

  return (
    <div>
      <AppTabs
        className={`
          [&>div]:before:hidden
          
          [&>div>div>div.ant-tabs-nav-list]:w-[343px] mx-auto
          [&>div>div>div.ant-tabs-nav-list]:mx-auto
          [&>div>div>div.ant-tabs-nav-list]:rounded-5xl
          [&>div>div>div.ant-tabs-nav-list]:bg-neutral-500
          [&>div>div>div.ant-tabs-nav-list]:!px-1
          
          [&>div>div>div>.ant-tabs-tab]:!text-base
          [&>div>div>div>.ant-tabs-tab]:!text-neutral-300
          [&>div>div>div>.ant-tabs-tab]:!justify-center
          
          [&>div>div>div>.ant-tabs-tab.ant-tabs-tab-active>.ant-tabs-tab-btn]:!text-neutral-100
          
          [&>div>div>div>.ant-tabs-tab]:!ml-0
          [&>div>div>div>.ant-tabs-tab]:!flex-1
          [&>div>div>div>.ant-tabs-tab]:!relative
          [&>div>div>div>.ant-tabs-tab]:!z-3
          
          [&>div>div>div>.ant-tabs-ink-bar]:bg-white
          [&>div>div>div>.ant-tabs-ink-bar]:rounded-full
          [&>div>div>div>.ant-tabs-ink-bar]:!h-[calc(100%-0.5rem)]
          [&>div>div>div>.ant-tabs-ink-bar]:top-1
          [&>div>div>div>.ant-tabs-ink-bar]:z-0
        `}
        animated={{
          inkBar: true,
          tabPane: false,
        }}
      >
        <AppTabPane tab="Upcoming" key="upcoming">
          {upcomingReservations.length ? (
            upcomingReservations.map((reservation) => (
              <ReservationItem
                key={reservation.id}
                reservation={reservation}
                onView={handleView}
                onViewReview={handleViewReview}
              />
            ))
          ) : (
            <AppEmpty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <span className="text-neutral-200 text-sm">
                  {t("client.appointment_not_found")}
                </span>
              }
            />
          )}
        </AppTabPane>
        <AppTabPane tab="Past" key="past">
          {pastReservations.length ? (
            pastReservations.map((reservation) => (
              <ReservationItem
                key={reservation.id}
                reservation={reservation}
                onRedo={handleRedo}
                onViewReview={handleViewReview}
                past
              />
            ))
          ) : (
            <AppEmpty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <span className="text-neutral-200 text-sm">
                  {t("client.appointment_not_found")}
                </span>
              }
            />
          )}
        </AppTabPane>
      </AppTabs>
      <ConfirmModal ref={confirmModalRef} />

      {selectedReservation && reviews && (
        <ReviewModal
          open={reviewModalOpened}
          onCancel={closeReviewModal}
          reservation={selectedReservation}
          review={reviews[0]}
        />
      )}
    </div>
  );
};

export default ClientDetailsAppointments;

interface ReservationItemProps {
  reservation: ClientReservation;
  past?: boolean;
  onRedo?: (reservation: ClientReservation) => void;
  onView?: (reservation: ClientReservation) => void;
  onViewReview?: (
    reservation: ClientReservation,
    reviews: ClientReview[]
  ) => void;
}

function ReservationItem({
  reservation,
  past,
  onRedo,
  onView,
  onViewReview,
}: ReservationItemProps) {
  const t = useTranslations();

  const month = useMemo(
    () => dayjs(reservation.start_time).format("MMM"),
    [reservation.start_time]
  );
  const date = useMemo(
    () => dayjs(reservation.start_time).format("DD"),
    [reservation.start_time]
  );
  const time = useMemo(
    () => dayjs(reservation.start_time).format("HH:mm"),
    [reservation.start_time]
  );

  const price = useMemo(
    () => reservation.items.reduce((price, item) => price + item.price, 0),
    [reservation]
  );

  const { data: reviews } = useQuery({
    queryKey: ["reviews", reservation.id],
    queryFn: () => {
      return ReviewRepository.getOne(reservation?.id)
        .then((res) => {
          return res.json();
        })
        .catch((error) => {
          console.log("Fetch reviews error", error);
          return null;
        });
    },
  });

  const isNoShow = reservation.status === AppointmentStatus.NO_SHOW;
  const isCancelled = reservation.status === AppointmentStatus.CANCELLED;

  return (
    <div className="py-4 flex items-center gap-2 border-b border-neutral-400">
      <div className="flex flex-col items-center w-[60px] space-y-[2px] h-18">
        <span className="text-sm font-normal text-neutral-100">{month}</span>
        <span className="text-xl font-bold text-neutral-100">{date}</span>
        <span className="text-sm font-normal text-neutral-100">{time}</span>
      </div>

      <div className="flex-1 space-y-2">
        {reservation.items.map((item) => (
          <div
            key={item.item_id}
            className="w-full border-l-4 pl-3 py-[2px] text-sm space-y-1"
            style={{
              borderLeftColor: item.color,
            }}
          >
            <div className="line-clamp-2">{item.product_name}</div>
            <div className="flex gap-x-1 text-neutral-300">
              <span>{formatDuration(item.duration_in_minutes)}</span> -
              <span>{item.staff_name || "Anyone"}</span>
              {isNoShow ? (
                <EyeInvisibleOutlined />
              ) : isCancelled ? (
                <StopOutlined />
              ) : null}
            </div>
          </div>
        ))}
      </div>
      <div className="h-18 min-w-[60px] flex items-center">
        <button
          onClick={() => {
            past ? onRedo?.(reservation) : onView?.(reservation);
          }}
          className="align-middle border border-neutral-400 rounded-2xl py-1 px-3 text-sm font-bold w-full inline-block"
        >
          {past ? t("client.redo") : t("client.view")}
        </button>
      </div>
      <div className="h-18 min-w-[60px] flex items-center justify-end relative">
        <span className="text-base font-bold text-right">
          {formatCurrency(price)}
        </span>

        {reviews && reviews.length > 0 && (
          <div className="absolute bottom-[-10px]">
            <MsgOutlined
              className="cursor-pointer"
              onClick={() => onViewReview?.(reservation, reviews)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
