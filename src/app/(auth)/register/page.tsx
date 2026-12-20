import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { getCurrentUser } from "@/server/auth/session";

export const metadata: Metadata = {
  title: "Daftar Akun",
};

export default async function RegisterPage() {
  const currentUser = await getCurrentUser();

  if (currentUser) {
    redirect("/dashboard");
  }

  return (
    <AuthShell
      title="Daftar akun baru"
      description="Buat akun Analyst untuk mulai mengelola tugas riset ESC. Akun Director, Manager, dan Marketing hanya tersedia melalui seeder/admin."
    >
      <RegisterForm />
    </AuthShell>
  );
}
