import { CourseHeader } from "../CourseHeader";
import { loadCourse } from "../course-data";
import { GradeGrid } from "../GradeGrid";

export default async function CourseGradesPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const { id, book } = await loadCourse(courseId);
  return (
    <main className="page stack">
      <CourseHeader courseId={id} name={book.course.courseName} semester={book.course.semester} enrolled={book.students.length} />
      <GradeGrid courseId={id} students={book.students} assessments={book.assessments} scores={book.scores} />
    </main>
  );
}
