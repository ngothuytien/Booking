import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";

type AuthOptions = {
  callbackUrl?: string;
};

export const useAuthRequired = (options: AuthOptions = {}) => {
  const { callbackUrl } = options;
  const session = useSession({
    required: true,
    onUnauthenticated() {
      redirect(`/api/auth/signin?callbackUrl=${callbackUrl || "/"}`);
    },
  });

  return session;
};
