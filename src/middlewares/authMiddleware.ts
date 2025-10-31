import { withAuth } from "next-auth/middleware";
import intlMiddleware from "src/middlewares/intlMiddleware";

export const publicPages: string[] = ["/login"];

const authMiddleware = withAuth(
  // This callback is only invoked if
  // the `authorized` callback has returned `true`
  // and not for pages listed in `pages`.
  function onSuccess(req) {
    return intlMiddleware(req);
  },
  {
    callbacks: {
      authorized: ({ token }) => token != null,
    },
    pages: {
      signIn: "/login",
    },
  }
);

export default authMiddleware;
