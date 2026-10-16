import { Suspense } from "react";

import { DynamicLearn } from "./_components/dynamic-learn";
import LearnSkeleton from "./_components/learn-skeleton";

export default function Page() {
  return (
    <Suspense fallback={<LearnSkeleton />}>
      <DynamicLearn />
    </Suspense>
  );
}
