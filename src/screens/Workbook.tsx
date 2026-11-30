import { Pressable, StyleSheet, Text, View } from "react-native";
import { useI18n } from "../i18n";
import { useNav } from "../nav";
import { useShore } from "../store";
import { colors, fonts } from "../theme";
import { Ornament, Screen } from "../ui";

export function Workbook() {
  const nav = useNav();
  const { t, book } = useI18n();
  const shore = useShore();

  return (
    <Screen>
      <Text style={styles.kicker}>{t.practice.kicker}</Text>
      <Text style={styles.title}>{t.practice.title}</Text>
      <Ornament />
      <Text style={styles.lead}>{t.practice.lead}</Text>
      {book.stages.map((stage) => (
        <Pressable
          key={stage.id}
          accessibilityRole="button"
          onPress={() => nav.push({ name: "stage", stageId: stage.id })}
          style={styles.row}
        >
          <View>
            <Text style={styles.numeral}>{t.practice.stage(stage.numeral)}</Text>
            <Text style={styles.name}>{stage.title}</Text>
            <Text style={styles.sub}>
              {t.practice.practices(stage.blocks.length)}
              {shore.byStage[stage.id] ? `  ·  ${t.practice.written(shore.byStage[stage.id])}` : ""}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { fontFamily: fonts.bodyItalic, color: colors.gold, fontSize: 13 },
  title: { fontFamily: fonts.display, fontSize: 42, color: colors.seaDeep },
  lead: { fontFamily: fonts.body, color: colors.inkSoft, fontSize: 14, lineHeight: 23, marginBottom: 12 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    marginBottom: 10,
  },
  numeral: { fontFamily: fonts.body, color: colors.roseDeep, fontSize: 12 },
  name: { fontFamily: fonts.display, fontSize: 26, color: colors.ink },
  sub: { fontFamily: fonts.bodyItalic, color: colors.inkSoft, fontSize: 13, marginTop: 2 },
  chevron: { fontFamily: fonts.display, fontSize: 28, color: colors.gold },
});
