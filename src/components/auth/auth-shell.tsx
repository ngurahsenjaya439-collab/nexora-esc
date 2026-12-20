import type { ReactNode } from "react";
import { FlaskConical, ShieldCheck, Sparkles } from "lucide-react";

import { APP_NAME } from "@/lib/constants";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-[#061a14] p-12 text-white lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-80"
          style={{
            background:
              "radial-gradient(55rem 38rem at 8% -8%, rgba(16,185,129,0.34), transparent 62%), radial-gradient(42rem 30rem at 92% 108%, rgba(5,150,105,0.28), transparent 60%)",
          }}
        />
        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-emerald-500 text-base font-bold text-emerald-950 shadow-lg shadow-emerald-950/40">
              N
            </span>
            <div>
              <p className="text-sm font-semibold tracking-[0.22em]">{APP_NAME}</p>
              <p className="text-[11px] text-emerald-100/60">ESC Research CMS</p>
            </div>
          </div>
        </div>

        <div className="relative max-w-md">
          <p className="inline-flex items-center gap-2 rounded-full bg-emerald-400/10 px-3 py-1 text-[11px] font-medium text-emerald-200 ring-1 ring-inset ring-emerald-300/20">
            <Sparkles className="size-3" />
            Deep Emerald · Research Workspace
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight">
            Satu workspace untuk seluruh siklus riset ESC.
          </h1>
          <p className="mt-4 text-sm leading-7 text-emerald-50/60">
            Kelola topik riset, penugasan analyst dan backup, serta pantau
            deadline tim dalam satu dashboard yang rapi.
          </p>

          <ul className="mt-8 space-y-3 text-sm text-emerald-50/75">
            <li className="flex items-start gap-3">
              <FlaskConical className="mt-0.5 size-4 shrink-0 text-emerald-400" />
              Topik riset dengan relevansi isu dan referensi awal.
            </li>
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-400" />
              Penugasan analyst utama dan backup yang jelas.
            </li>
          </ul>
        </div>

        <p className="relative text-[11px] text-emerald-100/40">
          East Side Central · Departemen Research
        </p>
      </section>

      <section className="flex items-center justify-center bg-[radial-gradient(60rem_36rem_at_100%_0%,rgba(16,185,129,0.10),transparent_60%)] bg-slate-50 px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-emerald-600 text-base font-bold text-white shadow-lg shadow-emerald-600/20">
                N
              </span>
              <div>
                <p className="text-sm font-semibold tracking-[0.2em] text-slate-900">
                  {APP_NAME}
                </p>
                <p className="text-[11px] text-slate-500">ESC Research CMS</p>
              </div>
            </div>
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
            ESC Research CMS
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            {title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>

          <div className="mt-7">{children}</div>

          <p className="mt-8 text-center text-xs text-slate-400">
            East Side Central · Departemen Research
          </p>
        </div>
      </section>
    </div>
  );
}
