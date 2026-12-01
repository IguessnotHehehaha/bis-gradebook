"use client";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";
import type { AttestationSummary } from "@gradebook/db";
import {
  courseComponentMax,
  courseTotal,
} from "@gradebook/shared/scoring";
import { useT } from "@/lib/i18n/client";
import { saveAttestationAction } from "../actions";

type ComponentNumber = 1 | 2 | 3 | 4;

type ComponentField =
  | "first"
  | "second"
  | "final"
  | "bonus";

const components: {
  number: ComponentNumber;
  field: ComponentField;
  label:
    | "feature.first"
    | "feature.second"
    | "feature.final"
    | "feature.bonus";
}[] = [
  { number: 1, field: "first", label: "feature.first" },
  { number: 2, field: "second", label: "feature.second" },
  { number: 3, field: "final", label: "feature.final" },
  { number: 4, field: "bonus", label: "feature.bonus" },
];

function AttestationCell({
  courseId,
  studentId,
  name,
  label,
  number,
  value,
  onSaved,
}: {
  courseId: number;
  studentId: number;
  name: string;
  label: string;
  number: ComponentNumber;
  value: number | null;
  onSaved: (value: number) => void;
}) {
  const { t } = useT();

  const [text, setText] = useState(
    value === null ? "" : String(value),
  );

  const [status, setStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");

  const [error, setError] = useState("");

  useEffect(() => {
    setText(value === null ? "" : String(value));
  }, [value]);

  async function save(event: FormEvent) {
    event.preventDefault();

    if (status === "saving") return;

    setStatus("saving");
    setError("");

    try {
      const result = await saveAttestationAction({
        courseId,
        studentId,
        attestationNumber: number,
        score: text,
      });

      if (!result.ok) {
        setError(result.error);
        setStatus("error");
        return;
      }

      onSaved(result.score);
      setText(String(result.score));
      setStatus("saved");
    } catch {
      setError(t("feature.saveFailed"));
      setStatus("error");
    }
  }

  return (
    <td className="num">
      <form onSubmit={save} className="stack">
        <input
          aria-label={`${name}: ${label}`}
          aria-invalid={status === "error"}
          inputMode="decimal"
          placeholder="—"
          value={text}
          required
          disabled={status === "saving"}
          onChange={(event) => {
            setText(event.target.value);
            setStatus("idle");
            setError("");
          }}
          style={{
            width: "6rem",
            alignSelf: "flex-end",
          }}
        />

        <span className="muted small">
          0–{courseComponentMax(number)}
        </span>

        <button
          className="primary"
          type="submit"
          disabled={status === "saving"}
        >
          {t(
            status === "saving"
              ? "feature.saving"
              : "feature.save",
          )}
        </button>

        {status === "saved" && (
          <span className="success" role="status">
            {t("feature.saved")}
          </span>
        )}

        {status === "error" && (
          <span className="error" role="alert">
            {error}
          </span>
        )}
      </form>
    </td>
  );
}

export function AttestationGrid({
  courseId,
  students,
  initial,
}: {
  courseId: number;
  students: {
    studentId: number;
    fullName: string;
    groupName: string;
  }[];
  initial: AttestationSummary[];
}) {
  const { t } = useT();
  const [results, setResults] = useState(initial);

  useEffect(() => {
    setResults(initial);
  }, [initial]);

  function update(
    studentId: number,
    field: ComponentField,
    value: number,
  ) {
    setResults((previous) => {
      const current: AttestationSummary =
        previous.find((r) => r.studentId === studentId) ?? {
          studentId,
          courseId,
          first: null,
          second: null,
          final: null,
          bonus: 0,
          total: null,
          average: null,
        };

      const next: AttestationSummary = {
        ...current,
        [field]: value,
      };

      next.total = courseTotal(
        next.first,
        next.second,
        next.final,
        next.bonus,
      );

      next.average = next.total;

      return [
        ...previous.filter((r) => r.studentId !== studentId),
        next,
      ];
    });
  }

  return (
    <section className="card stack">
      <h2>{t("feature.attestations")}</h2>
      <p className="muted">{t("feature.rule")}</p>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{t("grid.student")}</th>

              {components.map((component) => (
                <th
                  key={component.number}
                  className="num"
                >
                  {t(component.label)}
                </th>
              ))}

              <th className="num">
                {t("feature.total")}
              </th>
            </tr>
          </thead>

          <tbody>
            {students.map((student) => {
              const result = results.find(
                (r) => r.studentId === student.studentId,
              );

              return (
                <tr key={student.studentId}>
                  <th scope="row">
                    {student.fullName}
                    <span className="muted small block">
                      {student.groupName}
                    </span>
                  </th>

                  {components.map((component) => {
                    const value =
                      component.field === "bonus"
                        ? result?.bonus ?? 0
                        : result?.[component.field] ?? null;

                    return (
                      <AttestationCell
                        key={component.number}
                        courseId={courseId}
                        studentId={student.studentId}
                        name={student.fullName}
                        label={t(component.label)}
                        number={component.number}
                        value={value}
                        onSaved={(score) =>
                          update(
                            student.studentId,
                            component.field,
                            score,
                          )
                        }
                      />
                    );
                  })}

                  <td className="num avgcell">
                    {result?.total ?? "—"}
                  </td>
                </tr>
              );
            })}

            {students.length === 0 && (
              <tr>
                <td colSpan={6}>
                  {t("grid.noEnrolled")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}