import { Suspense } from "react";

import DynamicHome from "./_components/dynamic-home";
import HomeSkeleton from "./_components/home-skeleton";

export default function Home() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <DynamicHome />
    </Suspense>
  );
}
