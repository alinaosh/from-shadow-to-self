import { Pressable, StyleSheet, Text, View } from "react-native";
import { workbook } from "../content";
import { useNav } from "../nav";
import { useShore, useStore } from "../store";
import { colors, fonts } from "../theme";
import { Ornament, Screen } from "../ui";

export function Map() {
  const nav = useNav();
  const { data } = useStore();
  const shore = useShore();
  const chosen = data.assessment?.choiceId;

  return (
    <Screen>
      <Text style={styles.kicker}>My recovery map</Text>
      <Text style={styles.title}>Six shores</Text>
      <Ornament />
      <Text style={styles.lead}>
        Walk in any order. A lit lantern means you kept a page there. It is not a rank, and it does not expire.
      </Text>
      {workbook.stages.map((stage, index) => {
        const kept = shore.byStage[stage.id] ?? 0;
        const last = index === workbook.stages.length - 1;
        return (
          <View key={stage.id} style={styles.row}>
            <View style={styles.rail}>
              <View style={[styles.dot, kept > 0 && styles.dotLit, chosen === stage.id && styles.dotChosen]} />
              {last ? null : <View style={styles.line} />}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => nav.push({ name: "stage", stageId: stage.id })}
              style={styles.card}
            >
              <Text style={styles.numeral}>{stage.numeral}</Text>
              <Text style={styles.cardTitle}>{stage.title}</Text>
              <Text style={styles.subtitle}>{stage.subtitle}</Text>
              <Text style={styles.meta}>
                {chosen === stage.id ? "A place you chose  ·  " : ""}
                {kept === 0 ? "No pages kept yet" : `${kept} ${kept === 1 ? "page" : "pages"} kept`}
              </Text>
            </Pressable>
          </View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { fontFamily: fonts.bodyItalic, color: colors.gold, fontSize: 13 },
  title: { fontFamily: fonts.display, fontSize: 42, color: colors.seaDeep },
  lead: { fontFamily: fonts.body, color: colors.inkSoft, fontSize: 14, lineHeight: 23, marginBottom: 8 },
  row: { flexDirection: "row", gap: 12 },
  rail: { width: 22, alignItems: "center" },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.gold,
    backgroundColor: colors.ivory,
    marginTop: 18,
  },
  dotLit: { backgroundColor: colors.gold },
  dotChosen: { borderColor: colors.roseDeep },
  line: { width: 1, flex: 1, backgroundColor: colors.line, marginTop: 4 },
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    marginBottom: 12,
  },
  numeral: { fontFamily: fonts.display, color: colors.rose, fontSize: 16 },
  cardTitle: { fontFamily: fonts.display, fontSize: 26, color: colors.ink },
  subtitle: { fontFamily: fonts.bodyItalic, color: colors.inkSoft, fontSize: 13, marginTop: 2 },
  meta: { fontFamily: fonts.body, color: colors.sage, fontSize: 12, marginTop: 8 },
});
