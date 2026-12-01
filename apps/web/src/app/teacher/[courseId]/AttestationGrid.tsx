"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { AttestationSummary } from "@gradebook/db";
import { attestationAverage } from "@gradebook/shared/scoring";
import { useToast } from "@/components/Toaster";
import { useT } from "@/lib/i18n/client";
import { saveAttestationAction } from "../actions";

type Draft = { first: string; second: string };
const show = (v: number | null) => (v === null ? "" : String(v));
const parse = (text: string) => (text.trim() === "" ? null : Number(text.trim().replace(",", ".")));

export function AttestationGrid({ courseId, students, initial }: {
  courseId: number; students: { studentId: number; fullName: string; groupName: string }[]; initial: AttestationSummary[];
}) {
  const { t } = useT();
  const toast = useToast();
  const router = useRouter();
  const saved = useMemo(() => {
    const map = new Map<number, Draft>();
    for (const s of students) {
      const r = initial.find((x) => x.studentId === s.studentId);
      map.set(s.studentId, { first: show(r?.first ?? null), second: show(r?.second ?? null) });
    }
    return map;
  }, [students, initial]);
  const [drafts, setDrafts] = useState(saved);
  const [saving, setSaving] = useState(false);
  useEffect(() => { setDrafts(saved); }, [saved]);

  const changes = useMemo(() => {
    const list: { studentId: number; attestationNumber: 1 | 2; score: string }[] = [];
    for (const [studentId, d] of drafts) {
      const base = saved.get(studentId);
      if (d.first.trim() !== "" && d.first !== base?.first) list.push({ studentId, attestationNumber: 1, score: d.first });
      if (d.second.trim() !== "" && d.second !== base?.second) list.push({ studentId, attestationNumber: 2, score: d.second });
    }
    return list;
  }, [drafts, saved]);

  function edit(studentId: number, field: keyof Draft, value: string) {
    setDrafts((prev) => new Map(prev).set(studentId, { ...(prev.get(studentId) as Draft), [field]: value }));
  }

  async function saveAll(event: FormEvent) {
    event.preventDefault();
    if (saving || changes.length === 0) return;
    setSaving(true);
    try {
      const results = await Promise.all(changes.map((c) => saveAttestationAction({ courseId, ...c }).catch(() => ({ ok: false as const }))));
      const failed = results.filter((r) => !r.ok).length;
      if (failed === 0) toast.success(t("att.savedAll", { n: changes.length }));
      else toast.error(t("att.savedSome", { failed, total: changes.length }));
      router.refresh(); // reload saved values from the server
    } finally { setSaving(false); }
  }

  return <form onSubmit={saveAll} className="card stack">
    <div className="row between">
      <div><h2>{t("feature.attestations")}</h2><p className="muted">{t("feature.rule")}</p></div>
      <button className="primary" type="submit" disabled={saving || changes.length === 0}>
        {saving ? t("feature.saving") : changes.length ? t("att.saveChanges", { n: changes.length }) : t("att.noChanges")}
      </button>
    </div>
    <div className="table-wrap"><table>
      <thead><tr><th>{t("grid.student")}</th><th className="num">{t("feature.first")}</th><th className="num">{t("feature.second")}</th><th className="num">{t("feature.average")}</th></tr></thead>
      <tbody>{students.map((s) => {
        const d = drafts.get(s.studentId) ?? { first: "", second: "" };
        const a = parse(d.first), b = parse(d.second);
        const avg = a !== null && b !== null && Number.isFinite(a) && Number.isFinite(b) ? attestationAverage(a, b) : null;
        return <tr key={s.studentId}><th scope="row">{s.fullName}<span className="muted small block">{s.groupName}</span></th>
          {(["first", "second"] as const).map((f) => <td key={f} className="num">
            <input aria-label={`${s.fullName}: ${t(f === "first" ? "feature.first" : "feature.second")}`} inputMode="decimal" placeholder="—"
              value={d[f]} disabled={saving} onChange={(e) => edit(s.studentId, f, e.target.value)} style={{ width: "6rem" }} />
          </td>)}
          <td className="num avgcell">{avg ?? "—"}</td></tr>;
      })}{students.length === 0 && <tr><td colSpan={4}>{t("grid.noEnrolled")}</td></tr>}</tbody>
    </table></div>
  </form>;
}
