import { getGradebook } from "@gradebook/db";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/session";

/** Loads a course for the signed-in teacher; the database hides courses they do not teach. */
export async function loadCourse(courseId: string) {
  const user = await requireRole("teacher");
  const id = Number(courseId);
  if (!Number.isInteger(id)) notFound();
  const book = await getGradebook(user.id, id);
  if (!book) notFound();
  return { user, id, book };
}
