import { getAttestations } from "@gradebook/db";
import { PASS_MARK, average, isLow } from "@gradebook/shared/scoring";
import Link from "next/link";
import { getT } from "@/lib/i18n/server";
import { CourseHeader } from "./CourseHeader";
import { loadCourse } from "./course-data";

export default async function CourseOverviewPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const { user, id, book } = await loadCourse(courseId);
  const { t, plural } = await getT();
  const attestations = await getAttestations(user.id, id);

  const scores = Object.values(book.scores);
  const lowCount = scores.filter(isLow).length;
  const complete = attestations.filter((a) => a.first !== null && a.second !== null).length;

  return (
    <main className="page stack">
      <CourseHeader courseId={id} name={book.course.courseName} semester={book.course.semester} enrolled={book.students.length} />
      <div className="tiles">
        <div className="card tile"><p className="big">{book.students.length}</p><p className="muted">{t("grid.tile.students")}</p></div>
        <div className="card tile"><p className="big">{book.assessments.length}</p><p className="muted">{t("grid.tile.assessments")}</p></div>
        <div className="card tile"><p className="big">{average(scores) ?? t("common.none")}</p><p className="muted">{t("grid.tile.average")}</p></div>
        <div className="card tile"><p className={"big" + (lowCount ? " low" : "")}>{lowCount}</p><p className="muted">{t("grid.tile.below", { mark: PASS_MARK })}</p></div>
      </div>
      <div className="cards">
        <Link href={`/teacher/${id}/grades`} className="card course-card">
          <h2>{t("course.tab.grades")}</h2>
          <p className="muted">{t("course.grades.desc", { count: plural("count.grade", scores.length) })}</p>
          <p className="open-link">{t("course.open")}</p>
        </Link>
        <Link href={`/teacher/${id}/attestations`} className="card course-card">
          <h2>{t("course.tab.attestations")}</h2>
          <p className="muted">{t("course.attestations.desc", { done: complete, total: book.students.length })}</p>
          <p className="open-link">{t("course.open")}</p>
        </Link>
      </div>
    </main>
  );
}
