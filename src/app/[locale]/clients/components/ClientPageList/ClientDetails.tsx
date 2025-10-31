import { Grid } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import {
  CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import ClientDetailsAbout from "src/app/[locale]/clients/components/ClientPageList/About";
import ClientDetailsAppointmentStats from "src/app/[locale]/clients/components/ClientPageList/AppointmentStats";
import ClientDetailsAppointments from "src/app/[locale]/clients/components/ClientPageList/Appointments";
import ClientDetailsPayments from "src/app/[locale]/clients/components/ClientPageList/Payments";
import ClientDetailsPhotos from "src/app/[locale]/clients/components/ClientPageList/Photos";
import { LocalClientWithDetails } from "src/app/[locale]/clients/models/Client";
import AppDrawer from "src/components/base/AppDrawer";
import AppTabs, { AppTabPane } from "src/components/base/AppTabs";
import ChevronLeft from "src/components/icons/ChevronLeft";
import ChevronRight from "src/components/icons/ChevronRight";
import EmailBordered from "src/components/icons/EmailBordered";
import Phone from "src/components/icons/Phone";
import { useElementSize } from "src/hooks/useElementSize";
import { useWindowSize } from "src/hooks/useWindowSize";
import { AppointmentStatus } from "src/models/Scheduler";
import { formatUKPhoneNumber } from "src/utilities/number";
import { twMerge } from "tailwind-merge";

const VerticalScrollBar = dynamic(
  () =>
    import("@ez-kits/scrollbar-react").then(({ VerticalScrollBar }) => ({
      default: VerticalScrollBar,
    })),
  { ssr: false }
);

type DetailType = "appointments" | "photos" | "payments";

interface ClientDetailsProps {
  className?: string;
  client: LocalClientWithDetails;
}

const ClientDetails = ({ className, client }: ClientDetailsProps) => {
  const { lg } = Grid.useBreakpoint();
  const t = useTranslations();
  const windowSize = useWindowSize();
  const containerRef = useRef<HTMLDivElement>(null);
  const detailContainerRef = useRef<HTMLDivElement>(null);
  const detailContainerSize = useElementSize(detailContainerRef);

  const reservations = useMemo(() => {
    return client.reservations?.filter(
      (reservation) =>
        ![AppointmentStatus.DRAFT, AppointmentStatus.PENDING].includes(
          reservation.status
        )
    );
  }, [client.reservations]);

  const totalReservations = reservations?.length ?? 0;
  const finishedReservations = useMemo(() => {
    return reservations?.filter(
      (reservation) => reservation.status === AppointmentStatus.PAID
    );
  }, [reservations]);
  const revenue = useMemo(() => {
    const paidAmounts = finishedReservations?.map((reservation) =>
      reservation.items.reduce((price, item) => price + item.price, 0)
    );
    return paidAmounts
      ? paidAmounts.reduce((total, amount) => total + amount, 0)
      : 0;
  }, [finishedReservations]);
  const cancellationReservations = useMemo(() => {
    return (
      reservations?.filter(
        (reservation) => reservation.status === AppointmentStatus.CANCELLED
      ).length ?? 0
    );
  }, [reservations]);
  const noShowReservations = useMemo(() => {
    return (
      reservations?.filter(
        (reservation) => reservation.status === AppointmentStatus.NO_SHOW
      ).length ?? 0
    );
  }, [reservations]);
  const lastVisit = useMemo(() => {
    const reservations = client.reservations?.slice(0);

    reservations?.sort((a, b) => b.start_time - a.start_time);

    const lastReservation = reservations?.find((reservation) =>
      [AppointmentStatus.PAID, AppointmentStatus.CHECK_IN].includes(
        reservation.status
      )
    );

    return lastReservation
      ? dayjs(lastReservation.start_time).format("DD MMM YYYY")
      : "";
  }, [client.reservations]);

  const details = useMemo((): {
    id: DetailType;
    title: string;
    content: JSX.Element;
  }[] => {
    return [
      {
        id: "appointments",
        title: "Appointments",
        content: (
          <ClientDetailsAppointments reservations={reservations ?? []} />
        ),
      },
      {
        id: "photos",
        title: "Photos",
        content: (
          <ClientDetailsPhotos
            images={client?.images ?? []}
            clientId={client.id}
          />
        ),
      },
      {
        id: "payments",
        title: "Payments",
        content: (
          <ClientDetailsPayments transactions={client.transactions ?? []} />
        ),
      },
    ];
  }, [client]);

  useEffect(() => {
    const containerEl = containerRef.current;
    if (containerEl) {
      containerEl.scrollTop = 0;
    }
  }, [client]);

  // Handle drawer detail
  const [drawerOpened, setDrawerOpened] = useState(false);
  const [detailType, setDetailType] = useState<DetailType>("appointments");

  const drawerContent = useMemo(() => {
    return detailType ? details.find(({ id }) => id === detailType) : null;
  }, [detailType, details]);

  const openDrawer = useCallback((type: typeof detailType) => {
    setDrawerOpened(true);
    setDetailType(type);
  }, []);

  return (
    <div
      ref={containerRef}
      className={twMerge(
        "flex flex-col gap-y-4 lg:gap-y-0 relative no-scrollbar",
        className
      )}
    >
      <VerticalScrollBar
        container={containerRef}
        startOffset={
          detailContainerSize?.height +
          39 +
          (detailType === "appointments" ? 71 : 0)
        }
        className="w-2 rounded bg-neutral-400"
      />
      <div
        className="flex flex-col gap-y-4 sticky top-0 bg-white z-10 lg:pb-3"
        ref={detailContainerRef}
      >
        <div className="text-center mt-5">
          <h3 className="text-neutral-100 text-lg font-bold">
            {client.fullName}
          </h3>
          <span className="text-neutral-100 text-sm font-normal">
            {formatUKPhoneNumber(client.phoneNumber.replace("+44", "0"))}
          </span>
        </div>

        <div className="space-x-3 text-center">
          <a
            className={`
            inline-block h-11 w-11 !leading-[44px] rounded-full
            border border-neutral-300 !text-primary-green-100
            text-xl
          `}
            href={`tel:${client.phoneNumber}`}
          >
            <Phone />
          </a>
          {client.email ? (
            <a
              className={`
            inline-block h-11 w-11 !leading-[44px] rounded-full
            border border-neutral-300 !text-primary-green-100
            text-xl
          `}
              href={`mailto:${client.email}`}
            >
              <EmailBordered />
            </a>
          ) : null}
        </div>

        <ClientDetailsAppointmentStats
          className="py-4 lg:py-3 lg:px-4 border-y border-neutral-400"
          total={totalReservations}
          finished={finishedReservations?.length ?? 0}
          noShow={noShowReservations}
          cancellation={cancellationReservations}
          revenue={revenue}
          lastVisit={lastVisit}
        />
      </div>

      {lg ? (
        <AppTabs
          className={`
          flex-1
          [&>div>div>div]:w-full
          [&>div>div>div>.ant-tabs-tab]:!text-base
          [&>div>div>div>.ant-tabs-tab]:!justify-center
          [&>div>div>div>.ant-tabs-tab]:!ml-0
          [&>div>div>div>.ant-tabs-tab]:!flex-1
          [&>.ant-tabs-nav]:mb-0
          [&>.ant-tabs-nav]:sticky
          [&>.ant-tabs-nav]:z-20
          [&>.ant-tabs-nav]:top-[var(--top)]
          [&>.ant-tabs-nav]:bg-white
          [&>.ant-tabs-content-holder_[id*="appointments"]_.ant-tabs-nav]:bg-white
          [&>.ant-tabs-content-holder_[id*="appointments"]_.ant-tabs-nav]:z-20
          [&>.ant-tabs-content-holder_[id*="appointments"]_.ant-tabs-nav]:sticky
          [&>.ant-tabs-content-holder_[id*="appointments"]_.ant-tabs-nav]:mb-0
          [&>.ant-tabs-content-holder_[id*="appointments"]_.ant-tabs-nav]:py-4
          [&>.ant-tabs-content-holder_[id*="appointments"]_.ant-tabs-nav]:top-[calc(var(--top)+38.3px)]
        `}
          activeKey={detailType}
          onChange={(key) => setDetailType(key as unknown as DetailType)}
          animated={{
            inkBar: true,
            tabPane: false,
          }}
          style={
            {
              "--top": `${detailContainerSize.height - 0.5}px`,
            } as CSSProperties
          }
        >
          {details.map((detail) => (
            <AppTabPane tab={detail.title} key={detail.id} className="px-4">
              {detail.content}
            </AppTabPane>
          ))}
          <AppTabPane tab="About client" key="about">
            <ClientDetailsAbout client={client} />
          </AppTabPane>
        </AppTabs>
      ) : (
        <div className="space-y-1 lg:hidden">
          {details.map((detail) => (
            <div
              key={detail.id}
              className="flex gap-x-[6px] justify-between py-[6px]"
              onClick={() => openDrawer(detail.id)}
            >
              <label className="text-base text-neutral-100 font-bold">
                {detail.title}
              </label>
              <ChevronRight className="text-base text-neutral-300" />
            </div>
          ))}

          <AppDrawer
            width={windowSize.width}
            title={drawerContent?.title}
            closeIcon={<ChevronLeft />}
            open={drawerOpened}
            onClose={() => setDrawerOpened(false)}
          >
            {drawerContent?.content}
          </AppDrawer>
        </div>
      )}

      {!lg && (
        <div className="py-4 border-t border-neutral-400">
          <h4 className="text-base text-neutral-100 font-bold">
            {t("client.about_client")}
          </h4>
          <ClientDetailsAbout client={client} />
        </div>
      )}
    </div>
  );
};

export default ClientDetails;
