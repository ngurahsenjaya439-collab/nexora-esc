"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  UserPlus,
  UserRoundCheck,
} from "lucide-react";

import { initialActionState } from "@/lib/result";
import { registerAction } from "@/server/actions/auth.actions";

const inputClasses =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return (
    <p className="mt-1.5 flex items-start gap-1.5 text-xs text-rose-600">
      <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
      {messages[0]}
    </p>
  );
}

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(
    registerAction,
    initialActionState,
  );
  const [showPassword, setShowPassword] = useState(false);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-4">
      {!state.ok && state.message ? (
        <div
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          role="alert"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p>{state.message}</p>
        </div>
      ) : null}

      <div>
        <label
          htmlFor="name"
          className="block text-xs font-semibold text-slate-700"
        >
          Nama Lengkap
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={120}
          placeholder="mis. Abimanyu Hadi"
          className={`${inputClasses} mt-1.5`}
          aria-invalid={Boolean(errors.name)}
        />
        <FieldError messages={errors.name} />
      </div>

      <div>
        <label
          htmlFor="username"
          className="block text-xs font-semibold text-slate-700"
        >
          Username
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          minLength={3}
          maxLength={30}
          placeholder="mis. abimanyu.hadi"
          className={`${inputClasses} mt-1.5`}
          aria-invalid={Boolean(errors.username)}
        />
        <p className="mt-1.5 text-[11px] text-slate-400">
          Huruf, angka, titik, garis bawah, atau tanda hubung. Tidak dapat diubah
          setelah akun dibuat.
        </p>
        <FieldError messages={errors.username} />
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-xs font-semibold text-slate-700"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          maxLength={180}
          placeholder="nama@eastsidecentral.org"
          className={`${inputClasses} mt-1.5`}
          aria-invalid={Boolean(errors.email)}
        />
        <FieldError messages={errors.email} />
      </div>

      <div>
        <label
          htmlFor="password"
          className="block text-xs font-semibold text-slate-700"
        >
          Password
        </label>
        <div className="relative mt-1.5">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            placeholder="Minimal 8 karakter"
            className={`${inputClasses} pr-12`}
            aria-invalid={Boolean(errors.password)}
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center text-slate-400 transition hover:text-emerald-700"
            aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
        <FieldError messages={errors.password} />
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3.5 py-3 text-[11px] leading-5 text-emerald-800">
        <UserRoundCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
        Akun baru otomatis terdaftar sebagai Analyst dengan status Available.
        Role Director, Manager, dan Marketing hanya dapat dibuat melalui seeder/admin.
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-emerald-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:pointer-events-none disabled:opacity-60"
      >
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Membuat akun...
          </>
        ) : (
          <>
            <UserPlus className="size-4" />
            Daftar dan Masuk
          </>
        )}
      </button>

      <p className="text-center text-sm text-slate-500">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="font-semibold text-emerald-700 transition hover:text-emerald-600"
        >
          Masuk di sini
        </Link>
      </p>
    </form>
  );
}
