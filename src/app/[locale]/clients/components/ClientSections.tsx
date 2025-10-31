import { useRouter } from "next-intl/client";
import { LocalClient } from "src/app/[locale]/clients/models/Client";
import DefaultAvatar from "src/components/icons/DefaultAvatar";
import Edit from "src/components/icons/Edit";
import { formatUKPhoneNumber } from "src/utilities/number";
import { twMerge } from "tailwind-merge";

export interface ClientSectionItem {
  title: string;
  clients: LocalClient[];
}

interface ClientSectionsProps {
  sections: ClientSectionItem[];
  selectedClientId?: string;
  onClientClick?: (client: LocalClient) => void;
}

const ClientSections = ({
  sections,
  onClientClick,
  selectedClientId,
}: ClientSectionsProps) => {
  const router = useRouter();

  return (
    <div>
      {sections.map((section) => (
        <div key={section.title}>
          <div className="text-neutral-300 bg-[#F5F5F5] bg-opacity-50 px-4 py-2">
            {section.title}
          </div>
          <div>
            {section.clients.map((client) => (
              <div
                key={client.id}
                className={twMerge(
                  "flex gap-3 py-3 px-4 hover:bg-neutral-500 cursor-pointer",
                  selectedClientId === client.id && "!bg-neutral-400"
                )}
                onClick={() => onClientClick?.(client)}
              >
                <DefaultAvatar className="text-4xl" />
                <div className="flex flex-col flex-1 break-all">
                  <span className="text-base">{client.fullName}</span>
                  <span className="text-sm text-neutral-300">
                    {formatUKPhoneNumber(client.phoneNumber)}
                  </span>
                </div>
                <Edit
                  className="text-base !text-neutral-300 cursor-pointer hover:!text-primary-green-100"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    router.push("/clients/" + client.id);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ClientSections;
