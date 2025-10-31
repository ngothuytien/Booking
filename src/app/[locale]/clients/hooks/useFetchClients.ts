import { useQuery } from "@tanstack/react-query";
import { LocalClient } from "src/app/[locale]/clients/models/Client";
import ClientRepository from "src/app/[locale]/clients/repositories/ClientRepository";
import { transformServerClientToLocalClient } from "src/app/[locale]/clients/utilities/transformers/betweenLocalClientAndServerClient";
import usePartyId from "src/hooks/usePartyId";

export interface UseFetchClientsProps {
  enabled?: boolean;
  initialData?: LocalClient[];
  onSuccess?: (clients: LocalClient[]) => void;
}

export default function useFetchClients(
  { enabled, initialData, onSuccess }: UseFetchClientsProps = {
    enabled: true,
  }
) {
  const partyId = usePartyId();

  const { data: clients = [], ...queryState } = useQuery({
    queryKey: ["clients", partyId, "local"],
    enabled: partyId !== undefined ? enabled : false,
    initialData: () => (initialData?.length ? initialData : undefined),
    queryFn: async () => {
      return ClientRepository.get({
        partyId: partyId!,
      })
        .then((res) => res.json())
        .then((res) => {
          const clients = res.data
            .map((item) => transformServerClientToLocalClient(item))
            .map((client) => ({
              ...client,
              phoneNumber: client.phoneNumber.replace("+44", "0"),
            }));

          onSuccess?.(clients);
          return clients;
        });
    },
  });

  return {
    clients,
    queryState,
  };
}
