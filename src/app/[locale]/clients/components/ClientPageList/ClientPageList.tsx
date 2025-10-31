"use client";

import { PlusOutlined } from "@ant-design/icons";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Empty, Grid } from "antd";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import ClientDetails from "src/app/[locale]/clients/components/ClientPageList/ClientDetails";
import ClientSections, {
  ClientSectionItem,
} from "src/app/[locale]/clients/components/ClientSections";
import useFetchClients from "src/app/[locale]/clients/hooks/useFetchClients";
import { LocalClient } from "src/app/[locale]/clients/models/Client";
import ClientRepository from "src/app/[locale]/clients/repositories/ClientRepository";
import { transformServerClientDetailsToLocalClientDetails } from "src/app/[locale]/clients/utilities/transformers/betweenLocalClientDetailsAndServerClientWithDetails";
import DashboardPageContent from "src/components/DashboardLayout/DashboardPageContent";
import AppDrawer from "src/components/base/AppDrawer";
import AppEmpty from "src/components/base/AppEmpty";
import AppFloatButton from "src/components/base/AppFloatButton";
import { AppInputSearch } from "src/components/base/AppInput";
import ChevronLeft from "src/components/icons/ChevronLeft";
import useLocation from "src/hooks/useLocation";
import usePartyId from "src/hooks/usePartyId";
import { useWindowSize } from "src/hooks/useWindowSize";
import { normalizeString } from "src/utilities/string";

const VerticalScrollBar = dynamic(
  () =>
    import("@ez-kits/scrollbar-react").then(({ VerticalScrollBar }) => ({
      default: VerticalScrollBar,
    })),
  { ssr: false }
);

interface ClientPageListProps {}

const ClientPageList = (props: ClientPageListProps) => {
  const t = useTranslations();
  const { lg } = Grid.useBreakpoint();
  const windowSize = useWindowSize();
  const clientSectionsContainerRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // Handle query clients
  const {
    clients,
    queryState: { isLoading },
  } = useFetchClients();

  // Handle search - local search
  const [searchText, setSearchText] = useState("");

  const filteredClients: LocalClient[] = useMemo(() => {
    let result: LocalClient[] = clients.slice(0);

    if (searchText.length) {
      result = clients.filter((client) => {
        const nameMatchSearchText = normalizeString(client.fullName)
          .toLocaleLowerCase()
          .includes(normalizeString(searchText).toLocaleLowerCase());
        const phoneMatchSearchText = client.phoneNumber.includes(searchText);

        return nameMatchSearchText || phoneMatchSearchText;
      });
    }

    result.sort((a, b) => a?.fullName?.localeCompare(b?.fullName));

    return result;
  }, [searchText, clients]);

  const clientSections = useMemo((): ClientSectionItem[] => {
    const groupedClients = filteredClients.reduce<
      Record<string, ClientSectionItem>
    >((sections, client) => {
      const firstLetter = client.fullName?.[0].toUpperCase();
      const title = /\d+/.test(firstLetter) ? "#" : firstLetter;

      const section = sections[title] ?? {
        title,
        clients: [],
      };
      section.clients.push(client);

      sections[title] = section;

      return sections;
    }, {});

    return Object.values(groupedClients).sort((a, b) =>
      a.title.localeCompare(b.title)
    );
  }, [filteredClients]);

  // Handle select client
  const partyId = usePartyId();
  const { currentLocation } = useLocation();
  const [selectedClientId, setSelectedClientId] = useState<string>();

  const { data: selectedClient, isLoading: selectedClientLoading } = useQuery({
    queryKey: ["clients", selectedClientId, currentLocation?.id, partyId],
    enabled:
      selectedClientId !== undefined &&
      currentLocation !== undefined &&
      partyId !== undefined,
    queryFn: async () => {
      const res = await ClientRepository.getOne(
        selectedClientId!,
        currentLocation!.id,
        partyId!
      );

      return transformServerClientDetailsToLocalClientDetails(
        (await res.json()).data
      );
    },
  });

  useEffect(() => {
    if (lg) {
      setSelectedClientId((prev) => {
        if (prev) {
          return prev;
        }

        return clientSections[0]?.clients[0]?.id;
      });
    }
  }, [clientSections]);

  useEffect(() => {
    return () => {
      if (selectedClientId) {
        queryClient.invalidateQueries({
          queryKey: ["clients", selectedClientId],
        });
      }
    };
  }, [queryClient, selectedClientId]);

  return (
    <DashboardPageContent
      title={t("client.screen_list.title")}
      extra={
        <AppInputSearch
          placeholder={t("client.screen_list.search_box_placeholder")}
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value);
            setSelectedClientId(undefined);
          }}
          className="sm:!w-80"
        />
      }
      loading={isLoading || selectedClientLoading}
    >
      <div className="grid grid-cols-3 gap-4 min-h-[calc(100dvh-7.5rem)] sm:-mx-8">
        <div
          ref={clientSectionsContainerRef}
          className="lg:border-r border-neutral-400 col-span-3 lg:col-span-1 lg:max-h-[calc(100dvh-7.5rem)] overflow-auto sm:pl-4 sm:pr-4 no-scrollbar"
        >
          <VerticalScrollBar
            container={clientSectionsContainerRef}
            className="w-2 rounded bg-neutral-400"
          />
          {clientSections.length ? (
            <ClientSections
              sections={clientSections}
              selectedClientId={selectedClientId}
              onClientClick={({ id }) => {
                setSelectedClientId(id);
              }}
            />
          ) : (
            <AppEmpty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <span className="text-neutral-200 text-sm">
                  {t("client.not_found")}
                </span>
              }
            />
          )}
          <AppFloatButton
            icon={<PlusOutlined />}
            type="primary"
            shape="circle"
            href="/clients/add"
            className="!fixed lg:!sticky right-8 bottom-10 !ml-auto top-[calc(100%-5rem)]"
          />
        </div>
        {selectedClient && selectedClientId ? (
          lg ? (
            <div className="lg:col-span-2">
              <ClientDetails
                className="lg:max-h-[calc(100dvh-7.5rem)] overflow-auto sm:pr-4"
                client={selectedClient}
              />
            </div>
          ) : (
            <AppDrawer
              title={t("client.single")}
              width={windowSize.width}
              closeIcon={<ChevronLeft />}
              className="[&>div>.ant-drawer-body]:p-4"
              open={selectedClientId !== undefined}
              onClose={() => setSelectedClientId(undefined)}
            >
              <ClientDetails client={selectedClient} />
            </AppDrawer>
          )
        ) : null}
      </div>
    </DashboardPageContent>
  );
};

export default ClientPageList;
