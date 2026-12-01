"use server";

import { selfEnroll, updateStudentOwnedProfile } from "@gradebook/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/session";

export async function selfEnrollAction(form: FormData) {
  const user = await requireRole("student");
  const result = await selfEnroll(user.id, Number(form.get("courseId")));
  revalidatePath("/student");
  revalidatePath("/teacher");
  revalidatePath("/admin");
  revalidatePath("/student/enrollment");
  revalidatePath("/student/attestations");
  redirect(`/student/enrollment?enrollment=${result}`);
}

export async function updateOwnStudentProfileAction(formData: FormData) {
  const user = await requireRole("student");
  if (!user.studentId) redirect("/student/profile?status=invalid");
  const value = (key: string, max: number) => {
    const text = String(formData.get(key) ?? "").trim();
    if (text.length > max) throw new Error("invalid profile value");
    return text || null;
  };
  try {
    const rawUrl = value("photoUrl", 2048);
    let photoUrl: string | null = null;
    if (rawUrl) {
      const url = new URL(rawUrl);
      if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("invalid photo URL");
      photoUrl = url.toString();
    }
    const rawDate = String(formData.get("dateOfBirth") ?? "").trim();
    const dateOfBirth = rawDate ? new Date(`${rawDate}T00:00:00.000Z`) : null;
    if (dateOfBirth && (!Number.isFinite(dateOfBirth.getTime()) || dateOfBirth.toISOString().slice(0, 10) !== rawDate || dateOfBirth > new Date())) {
      throw new Error("invalid date of birth");
    }
    await updateStudentOwnedProfile(user.id, user.studentId, {
      photoUrl, phone: value("phone", 40), address: value("address", 500), dateOfBirth,
      emergencyContact: value("emergencyContact", 200), notes: value("notes", 2000),
    });
  } catch {
    redirect("/student/profile?status=invalid");
  }
  revalidatePath("/student");
  revalidatePath("/student/profile");
  revalidatePath("/admin");
  redirect("/student/profile?status=saved");
}
