"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/session";
import { fieldErrorsFromZod, type ActionState } from "@/lib/result";
import {
  authenticateUser,
  createAnalystAccount,
  findRegistrationConflict,
  getResearchDepartmentId,
  touchLastLogin,
} from "@/server/services/auth.service";
import { loginSchema, registerSchema } from "@/server/validators/auth.schema";

function safeRedirect(value: FormDataEntryValue | null): string {
  const path = typeof value === "string" ? value : "/dashboard";
  if (!path.startsWith("/") || path.startsWith("//")) return "/dashboard";
  if (path.startsWith("/login") || path.startsWith("/register")) {
    return "/dashboard";
  }
  return path;
}

async function establishSession(userId: string): Promise<void> {
  const session = await getSession();
  session.userId = userId;
  await session.save();

  try {
    await touchLastLogin(userId);
  } catch {
    // A failed login timestamp update must not block a valid session.
  }

  revalidatePath("/", "layout");
}

function uniqueFieldFromPrisma(error: unknown): "username" | "email" | null {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    const target = error.meta?.target;
    const fields = Array.isArray(target) ? target.join(",") : String(target ?? "");
    if (fields.includes("username")) return "username";
    if (fields.includes("email")) return "email";
  }

  return null;
}

export async function loginAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    identifier: String(formData.get("identifier") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Periksa kembali username/email dan password Anda.",
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }

  let user;
  try {
    user = await authenticateUser(parsed.data.identifier, parsed.data.password);
  } catch {
    return {
      ok: false,
      message: "Terjadi kesalahan saat memproses login. Silakan coba lagi.",
    };
  }

  if (!user) {
    return {
      ok: false,
      message: "Username/email atau password salah.",
    };
  }

  await establishSession(user.id);
  redirect(safeRedirect(formData.get("from")));
}

export async function registerAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    username: String(formData.get("username") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Periksa kembali data pendaftaran Anda.",
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }

  const { name, username, email, password } = parsed.data;

  try {
    const conflict = await findRegistrationConflict(username, email);

    if (conflict.username || conflict.email) {
      return {
        ok: false,
        message: "Akun tidak dapat dibuat. Periksa username dan email Anda.",
        fieldErrors: {
          ...(conflict.username
            ? { username: ["Username sudah digunakan"] }
            : {}),
          ...(conflict.email ? { email: ["Email sudah terdaftar"] } : {}),
        },
      };
    }

    const departmentId = await getResearchDepartmentId();
    const user = await createAnalystAccount({
      name,
      username,
      email,
      password,
      departmentId,
    });

    await establishSession(user.id);
  } catch (error) {
    const field = uniqueFieldFromPrisma(error);
    if (field === "username") {
      return {
        ok: false,
        message: "Username sudah digunakan.",
        fieldErrors: { username: ["Username sudah digunakan"] },
      };
    }
    if (field === "email") {
      return {
        ok: false,
        message: "Email sudah terdaftar.",
        fieldErrors: { email: ["Email sudah terdaftar"] },
      };
    }

    return {
      ok: false,
      message: "Terjadi kesalahan saat membuat akun. Silakan coba lagi.",
    };
  }

  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  const session = await getSession();
  session.destroy();
  revalidatePath("/", "layout");
  redirect("/login");
}
