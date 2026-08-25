import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";

import ConvexPing from "./src/convex-ping";

export default function App() {
  return (
    <View style={styles.screen}>
      <StatusBar style="auto" />
      <ConvexPing />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
});
