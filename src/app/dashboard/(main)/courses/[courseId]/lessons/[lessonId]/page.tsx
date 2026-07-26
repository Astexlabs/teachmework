import { LessonPlayer } from "./_components/lesson-player";
import { Id } from "#/server/convex/_generated/dataModel";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>;
}) {
  const { courseId, lessonId } = await params;
  return (
    <LessonPlayer
      courseIdOrSlug={courseId}
      lessonId={lessonId as Id<"learningLessons">}
    />
  );
}
