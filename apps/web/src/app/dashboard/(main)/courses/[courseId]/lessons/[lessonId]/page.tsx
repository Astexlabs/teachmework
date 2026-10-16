import { LessonPlayer } from "./_components/lesson-player";
import { Id } from "@teachmework/backend/data-model";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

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
