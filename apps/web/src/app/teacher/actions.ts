"use server";

import {
  saveAttestation,
  createAssessment,
  saveGradeScore,
} from "@gradebook/db";
import {
  attestationScoreSchema,
  saveScoreSchema,
  type SaveScoreInput,
} from "@gradebook/shared";
import { revalidatePath } from "next/cache";
import { getT } from "@/lib/i18n/server";
import { translateError } from "@/lib/i18n/translate";
import { getSessionUser } from "@/lib/session";

export type SaveScoreResult =
  | { ok: true; score: number }
  | { ok: false; error: string };

export async function saveScoreAction(
  input: SaveScoreInput,
): Promise<SaveScoreResult> {
  const tr = await getT();
  const user = await getSessionUser();

  if (!user || user.role === "student") {
    return {
      ok: false,
      error: tr.t("err.notAllowedGrades"),
    };
  }

  const parsed = saveScoreSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      error: translateError(
        tr,
        parsed.error.issues[0]?.message ??
          tr.t("err.invalidScore"),
      ),
    };
  }

  const result = await saveGradeScore(user.id, parsed.data);

  if (!result.ok) {
    return {
      ok: false,
      error: translateError(tr, result.error),
    };
  }

  if (result.changed) {
    revalidatePath("/teacher");
    revalidatePath(`/teacher/${parsed.data.courseId}`);
    revalidatePath("/student");
  }

  return {
    ok: true,
    score: result.score,
  };
}

export async function createAssessmentAction(
  courseId: number,
  assessmentName: string,
) {
  const tr = await getT();
  const user = await getSessionUser();

  if (!user || user.role === "student") {
    return {
      ok: false as const,
      error: tr.t("err.notAllowedAssessments"),
    };
  }

  const result = await createAssessment(
    user.id,
    courseId,
    assessmentName,
  );

  if (result.ok) {
    revalidatePath(`/teacher/${courseId}`);
  }

  return result.ok
    ? result
    : {
        ok: false as const,
        error: translateError(tr, result.error),
      };
}

export async function saveAttestationAction(input: {
  courseId: number;
  studentId: number;
  attestationNumber: number;
  score: string;
}) {
  const tr = await getT();
  const user = await getSessionUser();

  if (!user || user.role === "student") {
    return {
      ok: false as const,
      error: tr.t("err.notAllowedGrades"),
    };
  }

  const parsed = attestationScoreSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false as const,
      error: translateError(
        tr,
        parsed.error.issues[0]?.message ??
          tr.t("err.invalidScore"),
      ),
    };
  }

  const result = await saveAttestation(user.id, parsed.data);

  if (!result.ok) {
    return {
      ok: false as const,
      error: tr.t("feature.saveFailed"),
    };
  }

  revalidatePath(`/teacher/${parsed.data.courseId}`);
  revalidatePath(`/teacher/${parsed.data.courseId}/attestations`);
  revalidatePath("/student");

  return {
    ok: true as const,
    score: parsed.data.score,
  };
}