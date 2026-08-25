import { ConvexHttpClient } from "convex/browser";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { api } from "@teachmework/backend/api";
import { MAX_GENS_PER_DAY } from "@teachmework/core/lessons/limits";

import { getConvexUrl } from "./env";

type Ping =
  | { kind: "loading" }
  | { kind: "ok"; minuteOfDay: number }
  | { kind: "err"; msg: string };

export default function ConvexPing() {
  const url = getConvexUrl();
  const [ping, setPing] = useState<Ping>({ kind: "loading" });

  useEffect(() => {
    if (!url) return;

    const client = new ConvexHttpClient(url);
    let live = true;

    client
      .query(api.notifPrefs.mine, {})
      .then((prefs) => {
        if (live) setPing({ kind: "ok", minuteOfDay: prefs.minuteOfDay });
      })
      .catch((err: unknown) => {
        if (live) setPing({ kind: "err", msg: String(err) });
      });

    return () => {
      live = false;
    };
  }, [url]);

  const line =
    ping.kind === "loading" && !url
      ? "set EXPO_PUBLIC_CONVEX_URL to reach the backend"
      : ping.kind === "ok"
        ? `backend ok - reminder at ${Math.floor(ping.minuteOfDay / 60)}:00, ${MAX_GENS_PER_DAY} gens/day`
        : ping.kind === "err"
          ? `backend down: ${ping.msg}`
          : "pinging backend...";

  return (
    <View>
      <Text style={styles.title}>teachmework mobile</Text>
      <Text style={styles.line}>{line}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "center",
  },
  line: {
    color: "#666",
    fontSize: 14,
    textAlign: "center",
  },
});
