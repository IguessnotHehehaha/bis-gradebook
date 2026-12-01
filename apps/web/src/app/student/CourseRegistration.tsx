import {
  getAttestations,
  getStudentCourseCatalogue,
} from "@gradebook/db";
import { getT } from "@/lib/i18n/server";
import { selfEnrollAction } from "./actions";

export async function CourseRegistration({
  userId,
  status,
}: {
  userId: string;
  status?: string;
}) {
  const { t } = await getT();

  const [courses, results] = await Promise.all([
    getStudentCourseCatalogue(userId),
    getAttestations(userId),
  ]);

  const enrolledCourses = courses.filter(
    (course) => course.enrolled,
  );

  const notices = {
    enrolled: t("feature.enrollSuccess"),
    already: t("feature.already"),
    failed: t("feature.enrollFailed"),
  };

  const notice =
    status && Object.hasOwn(notices, status)
      ? notices[status as keyof typeof notices]
      : null;

  return (
    <>
      <section className="card stack">
        <h2>{t("feature.catalogue")}</h2>

        {notice && (
          <p
            role="status"
            className={
              status === "enrolled"
                ? "success"
                : "notice"
            }
          >
            {notice}
          </p>
        )}

        {courses.length === 0 ? (
          <p className="muted">
            {t("feature.noCourses")}
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>
                    {t("student.summary.subject")}
                  </th>
                  <th>
                    {t("student.summary.teacher")}
                  </th>
                  <th>
                    {t("student.summary.status")}
                  </th>
                </tr>
              </thead>

              <tbody>
                {courses.map((course) => (
                  <tr key={course.courseId}>
                    <td>
                      {course.courseName}
                      <span className="muted small block">
                        {course.semester}
                      </span>
                    </td>

                    <td>{course.teacherName}</td>

                    <td>
                      {course.enrolled ? (
                        <span className="badge">
                          {t("feature.enrolled")}
                        </span>
                      ) : (
                        <form action={selfEnrollAction}>
                          <input
                            type="hidden"
                            name="courseId"
                            value={course.courseId}
                          />

                          <button
                            className="primary"
                            type="submit"
                          >
                            {t("feature.enroll")}
                          </button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card stack">
        <h2>{t("feature.attestations")}</h2>
        <p className="muted">{t("feature.rule")}</p>

        {enrolledCourses.length === 0 ? (
          <p className="muted">
            {t("feature.noEnrollments")}
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>
                    {t("student.summary.subject")}
                  </th>
                  <th className="num">
                    {t("feature.first")}
                  </th>
                  <th className="num">
                    {t("feature.second")}
                  </th>
                  <th className="num">
                    {t("feature.final")}
                  </th>
                  <th className="num">
                    {t("feature.bonus")}
                  </th>
                  <th className="num">
                    {t("feature.total")}
                  </th>
                </tr>
              </thead>

              <tbody>
                {enrolledCourses.map((course) => {
                  const result = results.find(
                    (r) => r.courseId === course.courseId,
                  );

                  return (
                    <tr key={course.courseId}>
                      <td>
                        {course.courseName}
                        <span className="muted small block">
                          {course.semester}
                        </span>
                      </td>

                      <td className="num">
                        {result?.first ?? "—"}
                      </td>

                      <td className="num">
                        {result?.second ?? "—"}
                      </td>

                      <td className="num">
                        {result?.final ?? "—"}
                      </td>

                      <td className="num">
                        {result?.bonus ?? 0}
                      </td>

                      <td className="num avgcell">
                        {result?.total ?? "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}