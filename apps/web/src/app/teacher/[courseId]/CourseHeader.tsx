import Link from "next/link";
import { CourseTabs } from "@/components/CourseTabs";
import { getT } from "@/lib/i18n/server";

export async function CourseHeader({ courseId, name, semester, enrolled }: { courseId: number; name: string; semester: string; enrolled: number }) {
  const { t, plural } = await getT();
  return (
    <div className="stack">
      <div>
        <p className="crumb"><Link href="/teacher">{t("teacher.back")}</Link></p>
        <h1>{name}</h1>
        <p className="muted">{semester} · {plural("count.enrolled", enrolled)}</p>
      </div>
      <CourseTabs courseId={courseId} />
    </div>
  );
}
