import { z } from "zod";
import { MAX_SCORE, courseComponentMax } from "./scoring";

export {
  PASS_MARK,
  MAX_SCORE,
  isLow,
  average,
  attestationAverage,
  courseComponentMax,
  courseTotal,
} from "./scoring";

export { getRateLimitInfo, rateLimit } from "./rate-limit";

export type Role = "student" | "teacher" | "admin";

export interface Actor {
  id: string;
  role: Role;
  studentId: number | null;
  teacherId: number | null;
}

export type Decision =
  | { ok: true }
  | { ok: false; reason: string };

export function canViewStudentGrades(
  actor: Actor,
  studentId: number,
): Decision {
  if (actor.role === "admin") return { ok: true };

  if (actor.role === "student" && actor.studentId === studentId) {
    return { ok: true };
  }

  return {
    ok: false,
    reason: "You can only see your own grades.",
  };
}

export function canEditGrade(
  actor: Actor,
  course: { teacherId: number },
  studentIsEnrolled: boolean,
): Decision {
  if (actor.role === "student") {
    return {
      ok: false,
      reason: "Students cannot change grades.",
    };
  }

  if (
    actor.role === "teacher" &&
    actor.teacherId !== course.teacherId
  ) {
    return {
      ok: false,
      reason: "You can only grade courses you teach.",
    };
  }

  if (!studentIsEnrolled) {
    return {
      ok: false,
      reason: "This student is not enrolled in the course.",
    };
  }

  return { ok: true };
}

export function canManageEnrollments(actor: Actor): Decision {
  return actor.role === "admin"
    ? { ok: true }
    : {
        ok: false,
        reason: "Only an administrator can enroll students.",
      };
}

export function homePathFor(role: Role): string {
  switch (role) {
    case "student":
      return "/student";
    case "teacher":
      return "/teacher";
    case "admin":
      return "/admin";
  }
}

export const saveScoreSchema = z.object({
  courseId: z.coerce.number().int().positive(),
  studentId: z.coerce.number().int().positive(),
  assessmentName: z
    .string()
    .trim()
    .min(1, "Give the assessment a name.")
    .max(60, "Assessment name is too long (max 60 characters)."),
  score: z
    .string()
    .trim()
    .regex(
      /^\d{1,3}([.,]\d{1,2})?$/,
      "Enter a number like 72 or 72.5",
    )
    .transform((s) => Number(s.replace(",", ".")))
    .refine(
      (n) => n >= 0 && n <= MAX_SCORE,
      `Score must be between 0 and ${MAX_SCORE}.`,
    ),
});

export type SaveScoreInput = z.input<typeof saveScoreSchema>;

export const attestationScoreSchema = z
  .object({
    courseId: z.coerce.number().int().positive(),
    studentId: z.coerce.number().int().positive(),
    attestationNumber: z.coerce.number().int().min(1).max(4),
    score: saveScoreSchema.shape.score,
  })
  .superRefine((data, ctx) => {
    const max = courseComponentMax(data.attestationNumber);

    if (data.score > max) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["score"],
        message: `Score must be between 0 and ${max}.`,
      });
    }
  });