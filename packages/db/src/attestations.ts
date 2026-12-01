import {
  courseComponentMax,
  courseTotal,
} from "@gradebook/shared/scoring";
import { withUser } from "./withUser";

export interface AttestationSummary {
  studentId: number;
  courseId: number;
  first: number | null;
  second: number | null;
  final: number | null;
  bonus: number;
  total: number | null;
  average: number | null;
}

export async function getAttestations(
  userId: string,
  courseId?: number,
): Promise<AttestationSummary[]> {
  return withUser(userId, async (tx) => {
    const enrollments = await tx.enrollment.findMany({
      where: courseId === undefined ? {} : { courseId },
      include: { attestations: true },
      orderBy: [
        { courseId: "asc" },
        { studentId: "asc" },
      ],
    });

    return enrollments.map((e) => {
      const getScore = (number: number) =>
        e.attestations
          .find((a) => a.attestationNumber === number)
          ?.score.toNumber() ?? null;

      const first = getScore(1);
      const second = getScore(2);
      const final = getScore(3);
      const bonus = getScore(4) ?? 0;
      const total = courseTotal(first, second, final, bonus);

      return {
        studentId: e.studentId,
        courseId: e.courseId,
        first,
        second,
        final,
        bonus,
        total,
        average: total,
      };
    });
  });
}

export async function saveAttestation(
  userId: string,
  input: {
    studentId: number;
    courseId: number;
    attestationNumber: number;
    score: number;
  },
): Promise<{ ok: true } | { ok: false }> {
  const validIds = [input.studentId, input.courseId].every(
    (n) => Number.isInteger(n) && n > 0,
  );

  const validNumber = [1, 2, 3, 4].includes(
    input.attestationNumber,
  );

  const max = courseComponentMax(input.attestationNumber);

  const validScore =
    Number.isFinite(input.score) &&
    input.score >= 0 &&
    input.score <= max &&
    Math.abs(
      input.score * 100 - Math.round(input.score * 100),
    ) < 0.0000001;

  if (!validIds || !validNumber || !validScore) {
    return { ok: false };
  }

  try {
    await withUser(userId, async (tx) => {
      await tx.attestationResult.upsert({
        where: {
          studentId_courseId_attestationNumber: {
            studentId: input.studentId,
            courseId: input.courseId,
            attestationNumber: input.attestationNumber,
          },
        },
        create: {
          studentId: input.studentId,
          courseId: input.courseId,
          attestationNumber: input.attestationNumber,
          score: input.score,
          changedBy: userId,
        },
        update: {
          score: input.score,
          changedBy: userId,
          updatedAt: new Date(),
        },
      });
    });

    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function getStudentCourseCatalogue(userId: string) {
  return withUser(userId, async (tx) => {
    const self = await tx.appUser.findUnique({
      where: { id: userId },
    });

    if (
      !self ||
      self.role !== "STUDENT" ||
      self.studentId === null
    ) {
      return [];
    }

    const courses = await tx.course.findMany({
      include: {
        teacher: true,
        enrollments: {
          where: { studentId: self.studentId },
        },
      },
      orderBy: [
        { semester: "desc" },
        { courseName: "asc" },
        { courseId: "asc" },
      ],
    });

    return courses.map((c) => ({
      courseId: c.courseId,
      courseName: c.courseName,
      semester: c.semester,
      teacherName: c.teacher.fullName,
      enrolled: c.enrollments.length > 0,
    }));
  });
}

export async function selfEnroll(
  userId: string,
  courseId: number,
): Promise<"enrolled" | "already" | "failed"> {
  if (!Number.isInteger(courseId) || courseId <= 0) {
    return "failed";
  }

  try {
    return await withUser(userId, async (tx) => {
      const self = await tx.appUser.findUnique({
        where: { id: userId },
      });

      if (
        !self ||
        self.role !== "STUDENT" ||
        self.studentId === null
      ) {
        return "failed";
      }

      const result = await tx.enrollment.createMany({
        data: [
          {
            courseId,
            studentId: self.studentId,
          },
        ],
        skipDuplicates: true,
      });

      return result.count === 1 ? "enrolled" : "already";
    });
  } catch {
    return "failed";
  }
}