export function toAppHost(host: string): string {
  const lower = host.toLowerCase();
  const [hostname, port] = lower.split(":");
  const withoutWww = hostname.startsWith("www.") ? hostname.slice(4) : hostname;
  const appHostname = withoutWww.split(".")[0] === "app" ? withoutWww : `app.${withoutWww}`;
  return port ? `${appHostname}:${port}` : appHostname;
}
