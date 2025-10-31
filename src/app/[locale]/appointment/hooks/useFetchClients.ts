import { useQuery } from "@tanstack/react-query";
import { ClientItem } from "src/app/[locale]/appointment/models/client";
import ClientRepository from "src/app/[locale]/appointment/repositories/ClientsRepository";
import usePartyId from "src/hooks/usePartyId";

interface UseFetchClientProps {
  enabled?: boolean;
  initialData?: ClientItem[];
  onSuccess?: (clients: ClientItem[]) => void;
}

export default function useFetchClients(
  { enabled, initialData, onSuccess }: UseFetchClientProps = {
    enabled: true,
    initialData: [],
  }
) {
  const partyId = usePartyId();

  const { data: clients = [], ...queryState } = useQuery({
    queryKey: ["clients", partyId],
    enabled: !!partyId && enabled,
    initialData: () => (initialData?.length ? initialData : undefined),
    queryFn: () => {
      return ClientRepository.get({
        partyId,
      })
        .then((res) => res.json())
        .then(({ data }) => {
          const clients = data
            .map((client) => client)
            .map((client) => ({
              ...client,
              phone: client.phone?.replace("+44", "0"),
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
