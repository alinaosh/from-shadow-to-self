import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { stageById } from "../content";
import { useI18n } from "../i18n";
import { useNav } from "../nav";
import { useStore, type ProjectCard } from "../store";
import { colors, fonts } from "../theme";
import { Field, Ornament, Screen } from "../ui";

type Pane = "card" | "plan" | "chapters";

const paneIds: Pane[] = ["card", "plan", "chapters"];

export function Project() {
  const nav = useNav();
  const { t, book } = useI18n();
  const { data, setProject } = useStore();
  const [pane, setPane] = useState<Pane>("card");
  const card = data.project;
  const filled = Object.values(card).filter((value) => value.trim()).length;
  const creation = stageById("creation", book);

  const bind = (key: keyof ProjectCard) => ({
    value: card[key],
    onChangeText: (value: string) => setProject({ [key]: value }),
  });

  return (
    <Screen>
      <Text style={styles.kicker}>{t.project.kicker}</Text>
      <Text style={styles.title}>{t.project.title}</Text>
      <Ornament />
      <Text style={styles.lead}>{t.project.lead}</Text>
      <Text style={styles.motion}>{filled === 0 ? t.project.none : t.project.filled(filled)}</Text>
      <View style={styles.bar}>
        <View style={[styles.barFill, { width: `${(filled / 8) * 100}%` }]} />
      </View>
      <View style={styles.tabs}>
        {paneIds.map((id) => {
          const active = pane === id;
          const label = id === "card" ? t.project.card : id === "plan" ? t.project.plan : t.project.chapters;
          return (
            <Pressable accessibilityRole="button" key={id} onPress={() => setPane(id)} style={[styles.tab, active && styles.tabOn]}>
              <Text style={[styles.tabText, active && styles.tabTextOn]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>

      {pane === "card" ? (
        <View>
          <Field label={t.project.name} placeholder={t.project.nameHint} {...bind("name")} />
          <Field label={t.project.make} {...bind("make")} />
          <Field label={t.project.audience} {...bind("audience")} />
          <Field label={t.project.purpose} {...bind("purpose")} />
          <Field label={t.project.abilities} {...bind("abilities")} />
        </View>
      ) : null}

      {pane === "plan" ? (
        <View>
          <Text style={styles.hint}>{t.project.planHint}</Text>
          <Field label={t.project.planning} {...bind("planning")} />
          <Text style={styles.hint}>{t.project.createHint}</Text>
          <Field label={t.project.creating} {...bind("creating")} />
          <Text style={styles.hint}>{t.project.practiceHint}</Text>
          <Field label={t.project.practice} {...bind("practice")} />
        </View>
      ) : null}

      {pane === "chapters" && creation
        ? creation.blocks.map((block) => (
            <Pressable
              key={block.id}
              accessibilityRole="button"
              onPress={() => nav.push({ name: "block", stageId: creation.id, blockId: block.id })}
              style={styles.chapter}
            >
              <Text style={styles.chapterTitle}>{block.title}</Text>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))
        : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { fontFamily: fonts.bodyItalic, color: colors.gold, fontSize: 13 },
  title: { fontFamily: fonts.display, fontSize: 40, lineHeight: 44, color: colors.seaDeep },
  lead: { fontFamily: fonts.body, color: colors.inkSoft, fontSize: 14, lineHeight: 23 },
  motion: { fontFamily: fonts.bodyItalic, color: colors.sage, marginTop: 10, marginBottom: 8 },
  bar: { height: 4, backgroundColor: colors.line, borderRadius: 2, marginBottom: 16, overflow: "hidden" },
  barFill: { height: 4, backgroundColor: colors.rose },
  tabs: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  tab: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: colors.card,
  },
  tabOn: { backgroundColor: colors.rose, borderColor: colors.rose },
  tabText: { fontFamily: fonts.body, color: colors.ink, fontSize: 13 },
  tabTextOn: { color: colors.paper },
  hint: { fontFamily: fonts.bodyItalic, color: colors.inkSoft, fontSize: 13, lineHeight: 20, marginBottom: 8 },
  chapter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  chapterTitle: { fontFamily: fonts.body, fontSize: 16, color: colors.ink, flex: 1, paddingRight: 12 },
  chevron: { fontFamily: fonts.display, fontSize: 28, color: colors.gold },
});
