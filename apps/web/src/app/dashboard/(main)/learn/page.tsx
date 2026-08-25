import { Suspense } from "react";

import { LearnView } from "./_components/learn-view";

export default function Page() {
  return (
    <Suspense>
      <LearnView />
    </Suspense>
  );
}
