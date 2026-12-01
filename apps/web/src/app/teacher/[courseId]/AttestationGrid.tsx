"use client";

import { Table } from "@/components/ui/table";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { AttestationSummary } from "@gradebook/db";
import { courseComponentMax, courseTotal } from "@gradebook/shared/scoring";
import { useToast } from "@/components/Toaster";
import { useT } from "@/lib/i18n/client";
import { saveAttestationAction } from "../actions";

type ComponentNumber = 1 | 2 | 3 | 4;
type Field = "first" | "second" | "final" | "bonus";
type Draft = Record<Field, string>;

const components: { number: ComponentNumber; field: Field; label: "feature.first" | "feature.second" | "feature.final" | "feature.bonus" }[] = [
  { number: 1, field: "first", label: "feature.first" },
  { number: 2, field: "second", label: "feature.second" },
  { number: 3, field: "final", label: "feature.final" },
  { number: 4, field: "bonus", label: "feature.bonus" },
];

const show = (v: number | null | undefined) => (v === null || v === undefined ? "" : String(v));
const parse = (text: string) => {
  if (text.trim() === "") return null;
  const n = Number(text.trim().replace(",", "."));
  return Number.isFinite(n) ? n : null;
};
const cellKey = (studentId: number, number: number) => `${studentId}:${number}`;

export function AttestationGrid({ courseId, students, initial }: {
  courseId: number;
  students: { studentId: number; fullName: string; groupName: string }[];
  initial: AttestationSummary[];
}) {
  const { t } = useT();
  const toast = useToast();
  const router = useRouter();

  const fromServer = useMemo(() => {
    const map = new Map<number, Draft>();
    for (const s of students) {
      const r = initial.find((x) => x.studentId === s.studentId);
      map.set(s.studentId, { first: show(r?.first), second: show(r?.second), final: show(r?.final), bonus: show(r?.bonus ?? 0) });
    }
    return map;
  }, [students, initial]);
  // What is saved. Updated locally on success so the button resets even before the refresh lands.
  const [saved, setSaved] = useState(fromServer);
  const [drafts, setDrafts] = useState(fromServer);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  useEffect(() => { setSaved(fromServer); setDrafts(fromServer); setErrors({}); }, [fromServer]);

  const changes = useMemo(() => {
    const list: { studentId: number; attestationNumber: ComponentNumber; score: string }[] = [];
    for (const [studentId, d] of drafts) {
      const base = saved.get(studentId);
      for (const c of components) {
        if (d[c.field].trim() !== "" && parse(d[c.field]) !== parse(base?.[c.field] ?? "")) list.push({ studentId, attestationNumber: c.number, score: d[c.field] });
      }
    }
    return list;
  }, [drafts, saved]);

  function edit(studentId: number, field: Field, number: number, value: string) {
    setDrafts((prev) => new Map(prev).set(studentId, { ...(prev.get(studentId) as Draft), [field]: value }));
    setErrors((prev) => { const { [cellKey(studentId, number)]: _, ...rest } = prev; return rest; });
  }

  async function saveAll(event: FormEvent) {
    event.preventDefault();
    if (saving || changes.length === 0) return;
    setSaving(true);
    try {
      const results = await Promise.all(changes.map((c) =>
        saveAttestationAction({ courseId, ...c }).catch(() => ({ ok: false as const, error: t("feature.saveFailed") }))));
      const nextErrors: Record<string, string> = {};
      results.forEach((r, i) => { if (!r.ok) nextErrors[cellKey(changes[i].studentId, changes[i].attestationNumber)] = r.error; });
      const failed = Object.keys(nextErrors).length;
      setErrors(nextErrors);
      setSaved((prev) => {
        const next = new Map(prev);
        results.forEach((res, i) => {
          if (!res.ok) return;
          const c = changes[i];
          const field = components.find((x) => x.number === c.attestationNumber)!.field;
          next.set(c.studentId, { ...(next.get(c.studentId) as Draft), [field]: String(parse(c.score)) });
        });
        return next;
      });
      if (failed === 0) toast.success(t("att.savedAll", { n: changes.length }));
      else toast.error(t("att.savedSome", { failed, total: changes.length }));
      router.refresh(); // reload saved values and totals from the server
    } finally { setSaving(false); }
  }

  return <form onSubmit={saveAll} className="card stack">
    <div className="row between">
      <div><h2>{t("feature.attestations")}</h2><p className="muted">{t("feature.rule")}</p></div>
      <button className="primary" type="submit" disabled={saving || changes.length === 0}>
        {saving ? t("feature.saving") : changes.length ? t("att.saveChanges", { n: changes.length }) : t("att.noChanges")}
      </button>
    </div>
    <Table>
      <thead><tr>
        <th>{t("grid.student")}</th>
        {components.map((c) => <th key={c.number} className="num">{t(c.label)}<span className="muted small block">0–{courseComponentMax(c.number)}</span></th>)}
        <th className="num">{t("feature.total")}</th>
      </tr></thead>
      <tbody>{students.map((s) => {
        const d = drafts.get(s.studentId) ?? { first: "", second: "", final: "", bonus: "" };
        const total = courseTotal(parse(d.first), parse(d.second), parse(d.final), parse(d.bonus) ?? 0);
        return <tr key={s.studentId}>
          <th scope="row">{s.fullName}<span className="muted small block">{s.groupName}</span></th>
          {components.map((c) => {
            const error = errors[cellKey(s.studentId, c.number)];
            return <td key={c.number} className="num">
              <input aria-label={`${s.fullName}: ${t(c.label)}`} aria-invalid={!!error} inputMode="decimal" placeholder="—"
                value={d[c.field]} disabled={saving} onChange={(e) => edit(s.studentId, c.field, c.number, e.target.value)}
                style={{ width: "5.5rem" }} />
              {error && <span className="error small block" role="alert">{error}</span>}
            </td>;
          })}
          <td className="num avgcell">{total ?? "—"}</td>
        </tr>;
      })}{students.length === 0 && <tr><td colSpan={6}>{t("grid.noEnrolled")}</td></tr>}</tbody>
    </Table>
  </form>;
}
