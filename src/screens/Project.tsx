import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { stageById } from "../content";
import { useNav } from "../nav";
import { useStore, type ProjectCard } from "../store";
import { colors, fonts } from "../theme";
import { Field, Ornament, Screen } from "../ui";

type Pane = "card" | "plan" | "chapters";

const panes: { id: Pane; label: string }[] = [
  { id: "card", label: "Project card" },
  { id: "plan", label: "90-day plan" },
  { id: "chapters", label: "Chapters" },
];

export function Project() {
  const nav = useNav();
  const { data, setProject } = useStore();
  const [pane, setPane] = useState<Pane>("card");
  const card = data.project;
  const filled = Object.values(card).filter((value) => value.trim()).length;
  const creation = stageById("creation");

  const bind = (key: keyof ProjectCard) => ({
    value: card[key],
    onChangeText: (value: string) => setProject({ [key]: value }),
  });

  return (
    <Screen>
      <Text style={styles.kicker}>My personal project</Text>
      <Text style={styles.title}>Something of your own</Text>
      <Ornament />
      <Text style={styles.lead}>
        Creation is the sixth part of the method. These pages turn what you lived into a direction, not a verdict on the years.
      </Text>
      <Text style={styles.motion}>
        {filled === 0
          ? "Nothing here is in motion yet."
          : `${filled} of 8 project pages have your words. This counts the project only.`}
      </Text>
      <View style={styles.bar}>
        <View style={[styles.barFill, { width: `${(filled / 8) * 100}%` }]} />
      </View>
      <View style={styles.tabs}>
        {panes.map((item) => {
          const active = pane === item.id;
          return (
            <Pressable accessibilityRole="button" key={item.id} onPress={() => setPane(item.id)} style={[styles.tab, active && styles.tabOn]}>
              <Text style={[styles.tabText, active && styles.tabTextOn]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {pane === "card" ? (
        <View>
          <Field label="Project name" placeholder="A name, if one has arrived" {...bind("name")} />
          <Field label="What I want to make" {...bind("make")} />
          <Field label="Who it is for" {...bind("audience")} />
          <Field label="Purpose" {...bind("purpose")} />
          <Field label="Abilities I will use" {...bind("abilities")} />
        </View>
      ) : null}

      {pane === "plan" ? (
        <View>
          <Text style={styles.hint}>
            Days 1–30, planning: put the idea into words, name who it is for, look at what you already have, choose one measurable result.
          </Text>
          <Field label="Days 1–30 · Planning" {...bind("planning")} />
          <Text style={styles.hint}>Days 31–60, creating: prepare the first materials and make the changes the work needs.</Text>
          <Field label="Days 31–60 · Creating" {...bind("creating")} />
          <Text style={styles.hint}>
            Days 61–90, practice: show the work, launch the first version, and decide the next step.
          </Text>
          <Field label="Days 61–90 · Putting into practice" {...bind("practice")} />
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
