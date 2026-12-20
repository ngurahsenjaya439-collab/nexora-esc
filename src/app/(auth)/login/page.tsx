import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentUser } from "@/server/auth/session";

export const metadata: Metadata = {
  title: "Masuk",
};

function safeRedirect(value: string | string[] | undefined): string {
  const path = typeof value === "string" ? value : "/dashboard";
  if (!path.startsWith("/") || path.startsWith("//")) return "/dashboard";
  if (path.startsWith("/login") || path.startsWith("/register")) {
    return "/dashboard";
  }
  return path;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const currentUser = await getCurrentUser();
  const params = await searchParams;
  const redirectTo = safeRedirect(params.from);

  if (currentUser) {
    redirect(redirectTo);
  }

  return (
    <AuthShell
      title="Masuk ke workspace"
      description="Gunakan username atau email dan password akun ESC Anda."
    >
      <LoginForm redirectTo={redirectTo} />
    </AuthShell>
  );
}
