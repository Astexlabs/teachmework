import { connection } from "next/server";

import { DashboardHeader } from "#/components/shared/dashboard-header";

export default async function DynamicHeader() {
  await connection();
  return <DashboardHeader />;
}
