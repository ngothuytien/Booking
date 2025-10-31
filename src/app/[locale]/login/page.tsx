"use client";

import { Card } from "antd";
import { signIn, useSession } from "next-auth/react";
import { redirect, useSearchParams } from "next/navigation";
import AppButton from "src/components/base/AppButton";
import AppTypography from "src/components/base/AppTypography";

const LoginPage = () => {
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const callbackUrl =
    (searchParams && searchParams.get("callbackUrl")) || "/appointment";

  if (session) {
    redirect(callbackUrl);
  }

  return (
    <div className="h-[100vh] flex items-center justify-center">
      {status !== "loading" && (
        <Card className="min-w-[300px]">
          <AppTypography.Title level={2} className="text-center">
            Login
          </AppTypography.Title>
          <AppButton
            type="primary"
            block
            onClick={() => signIn("keycloak", { callbackUrl })}
          >
            Sign in with BookingCampus
          </AppButton>
        </Card>
      )}
    </div>
  );
};

export default LoginPage;
