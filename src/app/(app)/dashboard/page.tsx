import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  CircleDot,
  FileCheck2,
  FlaskConical,
  ListChecks,
  Plus,
  RotateCcw,
  TriangleAlert,
  UserCog,
  Users,
} from "lucide-react";

import { AvailabilityForm } from "@/components/research/availability-form";
import { Avatar } from "@/components/research/avatar";
import { CategoryChip } from "@/components/research/category-chip";
import { DeadlineBadge } from "@/components/research/deadline-badge";
import { PriorityBadge } from "@/components/research/priority-badge";
import { StatusBadge } from "@/components/research/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { FlashMessage } from "@/components/shared/flash-message";
import { MetricCard } from "@/components/shared/metric-card";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { AVAILABILITY_META, type AvailabilityValue } from "@/lib/constants";
import { formatDate } from "@/lib/dates";
import {
  isLeadershipRole,
  isMarketingRole,
  ROLE_LABELS,
} from "@/lib/roles";
import { cn } from "@/lib/utils";
import { requireUser } from "@/server/auth/session";
import {
  getDashboardData,
  type DashboardTopicWithDays,
} from "@/server/services/research.service";

export const metadata: Metadata = {
  title: "Dashboard",
};

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 19) return "Selamat sore";
  return "Selamat malam";
}

function DashboardTopicRow({
  topic,
  showDeadline = true,
}: {
  topic: DashboardTopicWithDays;
  showDeadline?: boolean;
}) {
  const primary = topic.assignments[0]?.user;

  return (
    <Link
      href={`/research/${topic.id}`}
      className="group flex flex-col gap-3 rounded-xl border border-transparent px-3 py-3 transition hover:border-slate-200 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-medium text-slate-900 group-hover:text-emerald-700">
            {topic.title}
          </p>
          <StatusBadge status={topic.status} />
          <PriorityBadge priority={topic.priority} />
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock className="size-3.5 text-slate-400" />
            {formatDate(topic.deadline)}
          </span>
          {primary ? (
            <span className="inline-flex items-center gap-1.5">
              <Avatar name={primary.name} size="sm" className="size-5 text-[9px]" />
              {primary.name}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-600">
              <TriangleAlert className="size-3.5" />
              Belum ada analyst
            </span>
          )}
          {topic.categories.slice(0, 1).map(({ category }) => (
            <CategoryChip key={category.id} name={category.name} color={category.color} />
          ))}
        </div>
      </div>
      {showDeadline ? (
        <div className="shrink-0">
          <DeadlineBadge deadline={topic.deadline} status={topic.status} />
        </div>
      ) : null}
    </Link>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const data = await getDashboardData(user);
  const isLeadership = isLeadershipRole(user.role);
  const isMarketing = isMarketingRole(user.role);

  const flash =
    params.denied === "1"
      ? {
          tone: "error" as const,
          message:
            "Halaman tersebut hanya dapat diakses oleh Director atau Manager.",
        }
      : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          isLeadership
            ? `${ROLE_LABELS[user.role]} workspace`
            : isMarketing
              ? "Marketing workspace"
              : "Analyst workspace"
        }
        title={`${greeting()}, ${user.name.split(" ")[0]}`}
        description={
          isLeadership
            ? "Pantau portofolio riset, beban kerja analyst, dan topik yang perlu perhatian hari ini."
            : isMarketing
              ? "Lihat ringkasan riset, dokumen hasil, dan status publikasi. Akses Anda bersifat lihat saja."
              : "Lihat tugas yang ditugaskan kepada Anda dan pantau sisa waktu setiap riset."
        }
        badge={
          isMarketing ? (
            <Badge className="bg-amber-50 text-amber-700 ring-amber-200">
              Marketing · Lihat saja
            </Badge>
          ) : undefined
        }
        actions={
          isLeadership ? (
            <Link
              href="/research/new"
              className={buttonClasses({ variant: "accent", size: "md" })}
            >
              <Plus className="size-4" />
              Buat Riset
            </Link>
          ) : (
            <Link
              href="/research"
              className={buttonClasses({ variant: "secondary", size: "md" })}
            >
              <FlaskConical className="size-4" />
              Semua Riset
            </Link>
          )
        }
      />

      {flash ? <FlashMessage tone={flash.tone} message={flash.message} /> : null}

      {isLeadership && data.metrics.pendingReview > 0 ? (
        <Link
          href="/research?status=IN_REVIEW"
          className="flex items-start gap-3 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm text-violet-800 transition hover:bg-violet-100"
        >
          <FileCheck2 className="mt-0.5 size-4 shrink-0 text-violet-600" />
          <span className="flex-1">
            <strong>{data.metrics.pendingReview} submission menunggu review.</strong>{" "}
            Tinjau hasil riset Analyst dan berikan keputusan approval atau revisi.
          </span>
          <ArrowUpRight className="mt-0.5 size-4 shrink-0" />
        </Link>
      ) : null}

      {!isLeadership && !isMarketing && data.myRevisionNeeded > 0 ? (
        <Link
          href="/my-tasks?status=REVISION_NEEDED"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 transition hover:bg-amber-100"
        >
          <RotateCcw className="mt-0.5 size-4 shrink-0 text-amber-600" />
          <span className="flex-1">
            <strong>{data.myRevisionNeeded} tugas perlu revisi.</strong> Baca
            catatan pimpinan lalu kirim ulang hasil perbaikan.
          </span>
          <ArrowUpRight className="mt-0.5 size-4 shrink-0" />
        </Link>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Riset"
          value={data.metrics.total}
          hint="Tidak termasuk arsip"
          icon={FlaskConical}
          tone="indigo"
          href="/research"
        />
        <MetricCard
          label="Sedang Berjalan"
          value={data.metrics.active}
          hint="In progress, review, revisi"
          icon={CircleDot}
          tone="blue"
          href="/research?status=IN_PROGRESS"
        />
        <MetricCard
          label="Mendekati Deadline"
          value={data.metrics.approaching}
          hint={
            data.metrics.overdue > 0
              ? `${data.metrics.overdue} riset overdue`
              : "≤ 3 hari lagi"
          }
          icon={CalendarClock}
          tone="amber"
          href="/research?due=approaching"
        />
        <MetricCard
          label="Selesai"
          value={data.metrics.completed}
          hint={`${data.metrics.completionRate}% completion rate`}
          icon={CheckCircle2}
          tone="emerald"
          href="/research?status=DONE"
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {!isLeadership && !isMarketing ? (
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-2">
                  <ListChecks className="size-4 text-emerald-600" />
                  <h2 className="text-sm font-semibold text-slate-900">Tugas Saya</h2>
                  {data.myRevisionNeeded > 0 ? (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
                      {data.myRevisionNeeded} revisi
                    </span>
                  ) : null}
                </div>
                <Link
                  href="/my-tasks"
                  className="text-xs font-medium text-emerald-700 hover:text-emerald-600"
                >
                  Kelola tugas
                </Link>
              </div>
              <div className="p-2">
                {data.myTasks.length === 0 ? (
                  <EmptyState
                    icon={ListChecks}
                    title="Belum ada tugas aktif"
                    description="Saat ini tidak ada riset aktif yang ditugaskan kepada Anda."
                    className="border-0 bg-transparent py-10"
                  />
                ) : (
                  <div className="divide-y divide-slate-100">
                    {data.myTasks.map((topic) => (
                      <DashboardTopicRow key={topic.id} topic={topic} />
                    ))}
                  </div>
                )}
              </div>
            </section>
          ) : null}

          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <TriangleAlert className="size-4 text-amber-500" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Perlu Perhatian
                </h2>
                {data.metrics.unassigned > 0 ? (
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
                    {data.metrics.unassigned} tanpa analyst
                  </span>
                ) : null}
              </div>
              <Link
                href="/research?due=attention"
                className="text-xs font-medium text-emerald-700 hover:text-emerald-600"
              >
                Lihat semua
              </Link>
            </div>
            <div className="p-2">
              {data.attention.length === 0 ? (
                <EmptyState
                  icon={CheckCircle2}
                  title="Semua terkendali"
                  description="Tidak ada riset overdue, mendekati deadline, atau tanpa analyst."
                  className="border-0 bg-transparent py-10"
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.attention.map((topic) => (
                    <DashboardTopicRow key={topic.id} topic={topic} />
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <FlaskConical className="size-4 text-slate-400" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Riset Terbaru
                </h2>
              </div>
              <Link
                href="/research"
                className="text-xs font-medium text-emerald-700 hover:text-emerald-600"
              >
                Semua riset
              </Link>
            </div>
            <div className="divide-y divide-slate-100 p-2">
              {data.recent.map((topic) => (
                <DashboardTopicRow key={topic.id} topic={topic} />
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          {!isMarketing ? (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <UserCog className="size-4 text-emerald-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Ketersediaan Saya
                </h2>
              </div>
              <p className="mt-1 text-[11px] leading-5 text-slate-500">
                Perbarui status agar Director atau Manager dapat mengatur penugasan dengan tepat.
              </p>
              <div className="mt-3">
                <AvailabilityForm
                  targetUserId={user.id}
                  initialAvailability={user.availability as AvailabilityValue}
                  initialNote={user.availabilityNote}
                />
              </div>
            </section>
          ) : null}

          {isLeadership ? (
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-2">
                  <Users className="size-4 text-emerald-600" />
                  <h2 className="text-sm font-semibold text-slate-900">
                    Beban Kerja Analyst
                  </h2>
                </div>
                <Link
                  href="/team"
                  className="text-xs font-medium text-emerald-700 hover:text-emerald-600"
                >
                  Kelola tim
                </Link>
              </div>
              <ul className="divide-y divide-slate-100">
                {data.workload.map((analyst) => {
                  const availability =
                    AVAILABILITY_META[analyst.availability as AvailabilityValue];
                  return (
                    <li
                      key={analyst.id}
                      className="flex items-center gap-3 px-5 py-3"
                    >
                      <Avatar name={analyst.name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-800">
                          {analyst.name}
                        </p>
                        <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <span
                            className={cn("size-1.5 rounded-full", availability.dot)}
                          />
                          {availability.label}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "inline-flex min-w-8 items-center justify-center rounded-lg px-2 py-1 text-xs font-semibold ring-1 ring-inset",
                          analyst.activeTasks === 0
                            ? "bg-slate-50 text-slate-500 ring-slate-200"
                            : analyst.activeTasks >= 3
                              ? "bg-rose-50 text-rose-700 ring-rose-200"
                              : "bg-emerald-50 text-emerald-700 ring-emerald-200",
                        )}
                        title="Riset aktif sebagai analyst utama"
                      >
                        {analyst.activeTasks}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          <section className="overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-600 to-emerald-600 p-5 text-white shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-100">
              Ringkasan Portofolio
            </p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">
              {data.metrics.completionRate}%
            </p>
            <p className="mt-1 text-sm text-emerald-100">
              {data.metrics.completed} dari {data.metrics.total} riset selesai.
            </p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-white"
                style={{ width: `${data.metrics.completionRate}%` }}
              />
            </div>
            <Link
              href="/research?status=DONE"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-white/90 hover:text-white"
            >
              Lihat riset selesai
              <ArrowUpRight className="size-3.5" />
            </Link>
          </section>

          {!isMarketing ? (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-slate-900">
                Cara kerja Sprint 2
              </h2>
              <ol className="mt-3 space-y-3 text-xs leading-5 text-slate-500">
                <li className="flex gap-2.5">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-emerald-50 text-[10px] font-semibold text-emerald-700">
                    1
                  </span>
                  Analyst memulai pengerjaan, melengkapi checklist DOD, lalu
                  mengirim hasil riset.
                </li>
                <li className="flex gap-2.5">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-emerald-50 text-[10px] font-semibold text-emerald-700">
                    2
                  </span>
                  Director atau Manager meninjau submission dan memilih approve atau meminta
                  revisi terstruktur.
                </li>
                <li className="flex gap-2.5">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-emerald-50 text-[10px] font-semibold text-emerald-700">
                    3
                  </span>
                  Revisi dikerjakan, dikirim ulang, lalu disetujui hingga topik
                  selesai.
                </li>
              </ol>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
