import { Suspense } from "react";

import { Id } from "@teachmework/backend/data-model";

import { LessonPlayer } from "./_components/lesson-player";
import LessonSkeleton from "./_components/lesson-skeleton";

export default function LessonPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: Id<"learningLessons"> }>;
}) {
  return (
    <Suspense fallback={<LessonSkeleton />}>
      <LessonPlayer params={params} />
    </Suspense>
  );
}
