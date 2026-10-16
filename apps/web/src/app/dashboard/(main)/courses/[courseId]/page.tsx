import { Suspense } from "react";

import { CourseView } from "./_components/course-view";
import CourseSkeleton from "./_components/course-skeleton";

export default function CoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  return (
    <Suspense fallback={<CourseSkeleton />}>
      <CourseView params={params} />
    </Suspense>
  );
}
