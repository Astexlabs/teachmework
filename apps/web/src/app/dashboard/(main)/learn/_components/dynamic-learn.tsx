import { connection } from "next/server";

import { LearnView } from "./learn-view";

export async function DynamicLearn() {
  await connection();
  return <LearnView />;
}
