"use client";

import { ChevronDown, LogOut, ShieldCheck } from "lucide-react";

import { Avatar } from "@/components/research/avatar";
import { isMarketingRole, ROLE_LABELS, type AppRole } from "@/lib/roles";
import { logoutAction } from "@/server/actions/auth.actions";

type MenuUser = {
  id: string;
  name: string;
  email: string;
  role: AppRole;
};

export function UserMenu({ user }: { user: MenuUser }) {
  return (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl border border-transparent p-1.5 transition hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
        <Avatar name={user.name} size="sm" />
        <span className="hidden min-w-0 text-left sm:block">
          <span className="block max-w-36 truncate text-sm font-medium text-slate-900">
            {user.name}
          </span>
          <span className="block text-[11px] text-slate-500">
            {ROLE_LABELS[user.role]}
          </span>
        </span>
        <ChevronDown className="size-4 text-slate-400 transition group-open:rotate-180" />
      </summary>

      <div className="absolute right-0 z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
        <div className="border-b border-slate-100 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Akun aktif
          </p>
          <div className="mt-2 flex items-center gap-3">
            <Avatar name={user.name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">
                {user.name}
              </p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          </div>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-700 ring-1 ring-inset ring-emerald-200">
            <ShieldCheck className="size-3" />
            {ROLE_LABELS[user.role]}
            {isMarketingRole(user.role) ? " · Lihat saja" : ""}
          </span>
        </div>

        <div className="p-2">
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
            >
              <LogOut className="size-4" />
              Keluar
            </button>
          </form>
        </div>
      </div>
    </details>
  );
}
