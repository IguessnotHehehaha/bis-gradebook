"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ScrubPagination } from "@/components/ui/scrub-pagination";
import { useT } from "@/lib/i18n/client";

export function AdminPagination({ page, pageCount, pageSize, pageSizes, href }: {
  page: number;
  pageCount: number;
  pageSize: number;
  pageSizes: readonly number[];
  href: string;
}) {
  const { t } = useT();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  function navigate(nextPage: number, nextSize: number) {
    const params = new URLSearchParams(href);
    params.set("page", String(nextPage));
    params.set("pageSize", String(nextSize));
    startTransition(() => router.push(`/admin?${params}`, { scroll: false }));
  }

  return (
    <div className="grid gap-3 border-t border-solid border-border pt-3" aria-busy={pending}>
      <label className="flex-row items-center gap-2 text-muted-foreground sm:justify-self-end">
        {t("admin.pagination.rowsPerPage")}
        <select
          value={pageSize}
          disabled={pending}
          className="min-h-11 rounded-md border-input bg-background px-3 text-sm text-foreground"
          onChange={(event) => navigate(1, Number(event.currentTarget.value))}
        >
          {pageSizes.map((size) => <option key={size} value={size}>{size}</option>)}
        </select>
      </label>
      {pageCount > 1 && (
        <ScrubPagination
          page={page}
          pageCount={pageCount}
          labels={{
            previous: t("admin.grades.previous"),
            next: t("admin.grades.next"),
            pageOf: (page, total) => t("admin.grades.page", { page, total }),
            valueText: (page, total) => t("admin.grades.page", { page, total }),
            page: (page) => t("admin.pagination.number", { page }),
            scrub: t("admin.pagination.scrub"),
            jumpTo: t("admin.pagination.jump"),
            pagination: t("admin.pagination.label"),
          }}
          onPageChange={(next) => navigate(next, pageSize)}
        />
      )}
    </div>
  );
}
