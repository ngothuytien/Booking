"use client";

import { SessionProvider } from "next-auth/react";

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider
      refetchInterval={30 * 60} // Refetch session after every 30 mins so that session doesn't expire.
    >
      {children}
    </SessionProvider>
  );
}
