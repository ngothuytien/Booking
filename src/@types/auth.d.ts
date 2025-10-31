import "next-auth";

declare module "next-auth" {
  /**
   * Returned by `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
   */
  interface Session {
    user: {
      name: string;
      email: string;
      image?: string;
      accessToken: string;
      tokenType?: string;
      accessTokenExpired: number;
      refreshTokenExpired: number;
      partyId: string;
    };
    error?: any;
  }
}
