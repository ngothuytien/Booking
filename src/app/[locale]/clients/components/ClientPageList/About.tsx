import { LocalClient } from "src/app/[locale]/clients/models/Client";

interface ClientDetailsAboutProps {
  client: LocalClient;
}

const ClientDetailsAbout = ({ client }: ClientDetailsAboutProps) => {
  return (
    <div className="space-y-4 pt-4">
      <AboutItem
        label="Birthday"
        description={
          client.birthday ? client.birthday.format("DD/MM/YYYY") : "N/A"
        }
      />
      <AboutItem label="Address" description={client.address || "N/A"} />
      <AboutItem label="Note" description={client.note || "N/A"} />
    </div>
  );
};

export default ClientDetailsAbout;

interface AboutItemProps {
  label: string;
  description: string;
}

export const AboutItem = ({ label, description }: AboutItemProps) => {
  return (
    <div>
      <label className="text-sm text-neutral-200">{label}</label>
      <p className="text-sm text-neutral-100 break-all">{description}</p>
    </div>
  );
};
