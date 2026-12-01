import { getAttestations } from "@gradebook/db";
import { CourseHeader } from "../CourseHeader";
import { loadCourse } from "../course-data";
import { AttestationGrid } from "../AttestationGrid";

export default async function CourseAttestationsPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const { user, id, book } = await loadCourse(courseId);
  const attestations = await getAttestations(user.id, id);
  return (
    <main className="page stack">
      <CourseHeader courseId={id} name={book.course.courseName} semester={book.course.semester} enrolled={book.students.length} />
      <AttestationGrid courseId={id} students={book.students} initial={attestations} />
    </main>
  );
}
