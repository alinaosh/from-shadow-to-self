import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNav } from "../nav";

const lines = ["Milk", "Bread", "Green apples", "Flowers for the table", "Call the clinic at 4", "Library books due"];

export function Discreet() {
  const nav = useNav();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 18 }]}>
      <View style={styles.head}>
        <Text style={styles.day}>Saturday</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Return" onPress={nav.back} hitSlop={12}>
          <Text style={styles.flower}>❀</Text>
        </Pressable>
      </View>
      <Text style={styles.note}>Notes</Text>
      {lines.map((line) => (
        <Text key={line} style={styles.line}>
          ○  {line}
        </Text>
      ))}
      <Text style={styles.hint}>Tap the flower when you are alone.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F3F3F5", paddingHorizontal: 22 },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  day: { fontSize: 15, color: "#8E8E93" },
  flower: { fontSize: 18, color: "#C7C7CC" },
  note: { fontSize: 34, fontWeight: "700", color: "#111", marginTop: 8, marginBottom: 18 },
  line: { fontSize: 20, color: "#1C1C1E", paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#D1D1D6" },
  hint: { marginTop: 28, color: "#C7C7CC", fontSize: 12 },
});
