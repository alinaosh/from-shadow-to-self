import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useI18n } from "../i18n";
import { useNav } from "../nav";

export function Discreet() {
  const nav = useNav();
  const { lang, t } = useI18n();
  const insets = useSafeAreaInsets();
  const day = new Date().toLocaleDateString(
    lang === "ru" ? "ru-RU" : lang === "de" ? "de-DE" : "en-GB",
    { weekday: "long" },
  );
  const today = day.charAt(0).toUpperCase() + day.slice(1);
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 18 }]}>
      <View style={styles.head}>
        <Text style={styles.day}>{today}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={t.discreet.return} onPress={nav.back} hitSlop={12}>
          <Text style={styles.flower}>○</Text>
        </Pressable>
      </View>
      <Text style={styles.note}>{t.discreet.notes}</Text>
      {t.discreet.lines.map((line) => (
        <Text key={line} style={styles.line}>
          ○  {line}
        </Text>
      ))}
      <Text style={styles.hint}>{t.discreet.hint}</Text>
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
