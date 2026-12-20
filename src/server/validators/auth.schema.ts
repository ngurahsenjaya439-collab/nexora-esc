import { z } from "zod";

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, "Username atau email wajib diisi")
    .max(180, "Username atau email maksimal 180 karakter"),
  password: z
    .string()
    .min(1, "Password wajib diisi")
    .max(128, "Password maksimal 128 karakter"),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter")
    .max(120, "Nama lengkap maksimal 120 karakter"),
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter")
    .max(30, "Username maksimal 30 karakter")
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      "Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung",
    )
    .toLowerCase(),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(180, "Email maksimal 180 karakter")
    .pipe(z.email({ error: "Format email tidak valid" })),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(128, "Password maksimal 128 karakter"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
