import { useSession } from "next-auth/react";

export default function usePartyId() {
  const session = useSession();

  if (session.data) {
    return session.data.user.partyId;
  }

  return undefined;
}
