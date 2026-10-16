import { connection } from "next/server";

import HomeDashboard from "./home-dashboard";

export default async function DynamicHome() {
  await connection();
  return <HomeDashboard />;
}
