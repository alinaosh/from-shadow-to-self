import { Pressable, StyleSheet, Text, View } from "react-native";
import { stageById } from "../content";
import { useNav } from "../nav";
import { useShore } from "../store";
import { colors, fonts } from "../theme";
import { displayTitle, Ornament, Prose, Screen } from "../ui";

export function StageScreen({ stageId }: { stageId: string }) {
  const nav = useNav();
  const shore = useShore();
  const stage = stageById(stageId);
  if (!stage) {
    return (
      <Screen back>
        <Text style={styles.title}>This chapter is missing.</Text>
      </Screen>
    );
  }

  return (
    <Screen back>
      <Text style={styles.kicker}>Stage {stage.numeral}</Text>
      <Text style={styles.title}>{stage.title}</Text>
      <Text style={styles.subtitle}>{stage.subtitle}</Text>
      <Ornament />
      <Prose paragraphs={stage.intro} />
      <Text style={styles.section}>Chapters</Text>
      {stage.blocks.map((block, index) => {
        const shown = displayTitle(block.title);
        return (
          <Pressable
            key={block.id}
            accessibilityRole="button"
            onPress={() => nav.push({ name: "block", stageId: stage.id, blockId: block.id })}
            style={styles.row}
          >
            <Text style={styles.index}>{index + 1}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.blockTitle}>{shown.title}</Text>
              {shown.kicker ? <Text style={styles.kickerSmall}>{shown.kicker}</Text> : null}
            </View>
          </Pressable>
        );
      })}
      {stage.closing.length ? (
        <View style={styles.closing}>
          <Text style={styles.section}>By the end of this chapter</Text>
          <Text style={styles.closingNote}>
            These are invitations, not tasks you must finish.
          </Text>
          <Prose paragraphs={stage.closing} />
        </View>
      ) : null}
      <Text style={styles.kept}>
        {shore.byStage[stage.id]
          ? `${shore.byStage[stage.id]} pages kept in this chapter.`
          : "No pages kept here yet."}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { fontFamily: fonts.bodyItalic, color: colors.gold, fontSize: 13 },
  title: { fontFamily: fonts.display, fontSize: 42, lineHeight: 46, color: colors.seaDeep },
  subtitle: { fontFamily: fonts.displayItalic, fontSize: 20, color: colors.roseDeep, marginTop: 4 },
  section: { fontFamily: fonts.display, fontSize: 28, color: colors.seaDeep, marginTop: 8, marginBottom: 8 },
  row: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  index: { fontFamily: fonts.display, fontSize: 22, color: colors.rose, width: 28 },
  blockTitle: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.ink },
  kickerSmall: { fontFamily: fonts.bodyItalic, fontSize: 13, color: colors.inkSoft, marginTop: 2 },
  closing: {
    marginTop: 18,
    backgroundColor: colors.sageWash,
    borderRadius: 16,
    padding: 14,
  },
  closingNote: { fontFamily: fonts.bodyItalic, color: colors.inkSoft, marginBottom: 8 },
  kept: { marginTop: 16, fontFamily: fonts.bodyItalic, color: colors.sage },
});
