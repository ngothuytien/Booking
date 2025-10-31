import jwtDecode from "jwt-decode";
import { NextAuthOptions } from "next-auth";
import { JWT } from "next-auth/jwt";
import KeycloakProvider from "next-auth/providers/keycloak";

const {
  KEYCLOAK_ID,
  KEYCLOAK_SECRET,
  KEYCLOAK_ISSUER,
  KEYCLOAK_TOKEN_URL,
  NEXTAUTH_URL,
  NEXTAUTH_CLIENT_ID,
} = process.env;
interface JWTToken extends JWT {
  refreshTokenExpired: number;
}

const refreshAccessToken = async (token: JWTToken) => {
  try {
    if (Date.now() > token.refreshTokenExpired) {
      throw new Error("Refresh Token Expired");
    }
    const details = {
      client_id: KEYCLOAK_ID,
      client_secret: KEYCLOAK_SECRET,
      grant_type: "refresh_token",
      refresh_token: token.refreshToken,
    };
    const formBody: string[] = [];
    Object.entries(details).forEach(([key, value]: [string, any]) => {
      const encodedKey = encodeURIComponent(key);
      const encodedValue = encodeURIComponent(value);
      formBody.push(encodedKey + "=" + encodedValue);
    });
    const formData = formBody.join("&");
    const url = KEYCLOAK_TOKEN_URL || "";
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      },
      body: formData,
    });
    const refreshedTokens = await response.json();
    if (!response.ok) {
      throw refreshedTokens;
    }
    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      accessTokenExpired: Date.now() + refreshedTokens.expires_in * 1000,
      refreshTokenExpired:
        Date.now() + refreshedTokens.refresh_expires_in * 1000,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
    };
  } catch (error) {
    return {
      ...token,
      error,
    };
  }
};

const keycloak = KeycloakProvider({
  clientId: KEYCLOAK_ID || "",
  clientSecret: KEYCLOAK_SECRET || "",
  issuer: KEYCLOAK_ISSUER || "",
});

export const authOptions: NextAuthOptions = {
  providers: [keycloak],
  callbacks: {
    jwt: ({ token, user, account }: any) => {
      // Initial sign in
      if (account && user) {
        token.idToken = account.id_token;
        token.provider = account.provider;
        token.accessToken = account.accessToken;
        token.accessTokenExpired = account.expires_at;
        token.refreshToken = account.refresh_token;
        token.refreshTokenExpired =
          Date.now() + account.refresh_expires_in * 1000;
        token.scope = account.scope;
        token.user = user;
        return token;
      }

      // Return previous token if the access token has not expired yet
      if (Date.now() < token.accessTokenExpired) {
        return token;
      }

      // Access token has expired, try to update it
      return refreshAccessToken(token);
    },
    session: ({ session, token }) => {
      const extendData: any = {};
      if (token.accessToken) {
        const tokenData = jwtDecode(token.accessToken as string) as any;
        extendData.partyId = tokenData.bc_party_id;
      }

      return {
        ...session,
        user: {
          ...session.user,
          accessToken: token?.accessToken,
          tokenType: token?.tokenType,
          accessTokenExpired: token.accessTokenExpired,
          refreshTokenExpired: token.refreshTokenExpired,
          scope: token.scope,
          ...extendData,
        },
        error: token?.error,
      };
    },
  },
  events: {
    async signOut({ token }) {
      const { provider, idToken } = token!;
      if (provider === "keycloak") {
        const issuerUrl = keycloak.options!.issuer!;
        const logOutUrl = new URL(
          `${issuerUrl}/protocol/openid-connect/logout`
        );
        if (NEXTAUTH_URL) {
          logOutUrl.searchParams.set("post_logout_redirect_uri", NEXTAUTH_URL);
        }
        if (idToken) {
          logOutUrl.searchParams.set("id_token_hint", idToken as string);
        } else if (NEXTAUTH_CLIENT_ID) {
          logOutUrl.searchParams.set("client_id", NEXTAUTH_CLIENT_ID);
        }
        await fetch(logOutUrl);
      }
    },
  },
  pages: {
    signIn: "/login",
  },
};
