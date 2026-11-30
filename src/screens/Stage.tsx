import { Pressable, StyleSheet, Text, View } from "react-native";
import { stageById } from "../content";
import { useI18n } from "../i18n";
import { useNav } from "../nav";
import { useShore } from "../store";
import { colors, fonts } from "../theme";
import { displayTitle, Fold, Screen } from "../ui";

export function StageScreen({ stageId }: { stageId: string }) {
  const nav = useNav();
  const { t, book } = useI18n();
  const shore = useShore();
  const stage = stageById(stageId, book);
  if (!stage) {
    return (
      <Screen back>
        <Text style={styles.title}>{t.stage.missing}</Text>
      </Screen>
    );
  }

  return (
    <Screen back>
      <Text style={styles.kicker}>{t.stage.kicker(stage.numeral)}</Text>
      <Text style={styles.title}>{stage.title}</Text>
      <Text style={styles.subtitle}>{stage.subtitle}</Text>
      <Fold
        label={t.stage.few}
        moreLabel={t.stage.more}
        paragraphs={stage.intro}
        maxChars={280}
      />
      <Text style={styles.section}>{t.stage.practices}</Text>
      {stage.blocks.map((block, index) => {
        const shown = displayTitle(block.title);
        const count = block.exercises.length || 1;
        return (
          <Pressable
            key={block.id}
            accessibilityRole="button"
            onPress={() => nav.push({ name: "block", stageId: stage.id, blockId: block.id })}
            style={styles.row}
          >
            <Text style={styles.index}>{t.count(index + 1)}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.blockTitle}>{shown.title}</Text>
              <Text style={styles.kickerSmall}>
                {t.stage.exercises(count)}
                {shown.kicker ? `  ·  ${shown.kicker}` : ""}
              </Text>
            </View>
          </Pressable>
        );
      })}
      {stage.closing.length ? (
        <View style={styles.closing}>
          <Fold
            label={t.stage.leave}
            moreLabel={t.stage.closing}
            paragraphs={stage.closing}
            maxChars={220}
          />
        </View>
      ) : null}
      <Text style={styles.kept}>
        {shore.byStage[stage.id] ? t.stage.kept(shore.byStage[stage.id]) : t.stage.none}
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
  index: { fontFamily: fonts.display, fontSize: 20, color: colors.rose, minWidth: 36 },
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
