import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminStudentProfile } from "@gradebook/db";
import { getT } from "@/lib/i18n/server";
import { requireRole } from "@/lib/session";
import { updateStudentProfileAction } from "../../actions";

type Params = { studentId: string };
export default async function StudentProfilePage({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<{ status?: string }> }) {
  const [user, route, query, { t }] = await Promise.all([requireRole("admin"), params, searchParams, getT()]);
  const studentId = Number(route.studentId);
  if (!Number.isSafeInteger(studentId) || studentId < 1) notFound();
  const student = await getAdminStudentProfile(user.id, studentId);
  if (!student) notFound();
  const birthDate = student.dateOfBirth?.toISOString().slice(0, 10) ?? "";
  return <main className="page stack">
    <p><Link href="/admin?view=students">← {t("admin.section.students")}</Link></p>
    <header className="row gap-4 items-center">
      {student.photoUrl ? <img src={student.photoUrl} alt={student.fullName} className="h-24 w-24 rounded-full object-cover" /> : <div aria-hidden="true" className="grid h-24 w-24 place-items-center rounded-full bg-muted text-3xl font-semibold">{student.fullName.slice(0, 1).toUpperCase()}</div>}
      <div><h1>{student.fullName}</h1><p className="muted">{student.email} · {student.group.groupName} · ID {student.studentId}</p></div>
    </header>
    {query.status === "saved" && <p className="success" role="status">{t("profile.saved")}</p>}
    {query.status === "invalid" && <p className="error" role="alert">{t("profile.invalid")}</p>}
    <form action={updateStudentProfileAction} className="card stack">
      <h2>{t("profile.title")}</h2>
      <input type="hidden" name="studentId" value={student.studentId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label>{t("profile.photoUrl")}<input name="photoUrl" type="url" maxLength={2048} defaultValue={student.photoUrl ?? ""} placeholder="https://…" /></label>
        <label>{t("profile.phone")}<input name="phone" type="tel" maxLength={40} defaultValue={student.phone ?? ""} /></label>
        <label>{t("profile.dateOfBirth")}<input name="dateOfBirth" type="date" defaultValue={birthDate} /></label>
        <label>{t("profile.emergencyContact")}<input name="emergencyContact" maxLength={200} defaultValue={student.emergencyContact ?? ""} /></label>
        <label className="sm:col-span-2">{t("profile.address")}<textarea name="address" maxLength={500} rows={2} defaultValue={student.address ?? ""} /></label>
        <label className="sm:col-span-2">{t("profile.notes")}<textarea name="notes" maxLength={2000} rows={4} defaultValue={student.notes ?? ""} /></label>
      </div>
      <div><button className="primary">{t("profile.save")}</button></div>
    </form>
  </main>;
}
