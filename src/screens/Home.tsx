import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { stageById } from "../content";
import { useNav } from "../nav";
import { useShore, useStore } from "../store";
import { colors, fonts } from "../theme";
import { Button, Ornament, QuietLink, Screen } from "../ui";

const hero = require("../../assets/hero-shore.jpg");

export function Home() {
  const nav = useNav();
  const { data } = useStore();
  const shore = useShore();
  const suggested = data.assessment ? stageById(data.assessment.choiceId) : undefined;

  return (
    <Screen>
      <Image source={hero} style={styles.hero} resizeMode="cover" />
      <Text style={styles.kicker}>A digital journey of awareness, recovery and creation</Text>
      <Text style={styles.title}>From Shadow to Self</Text>
      <Ornament />
      <Text style={styles.epigraph}>
        “This book isn’t about how to survive a relationship with an abuser. It’s about how, one day, to stop living as his shadow.”
      </Text>

      {suggested ? (
        <View style={styles.card}>
          <Text style={styles.cardKicker}>A place you chose</Text>
          <Text style={styles.cardTitle}>
            {suggested.numeral}. {suggested.title}
          </Text>
          <Text style={styles.cardBody}>{suggested.subtitle}</Text>
          <Button
            label="Continue this chapter"
            onPress={() => nav.push({ name: "stage", stageId: suggested.id })}
          />
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Where are you standing?</Text>
          <Text style={styles.cardBody}>
            Five quiet questions. They do not diagnose you, and they do not lock any chapter.
          </Text>
          <Button label="Find where I am" onPress={() => nav.push({ name: "assessment" })} />
        </View>
      )}

      <View style={styles.shoreHead}>
        <Text style={styles.section}>Lanterns on the shore</Text>
        <Text style={styles.shoreCount}>
          {shore.total === 0
            ? "Nothing is kept until you choose to keep a page."
            : `${shore.total} ${shore.total === 1 ? "page" : "pages"} kept`}
        </Text>
      </View>
      <View style={styles.lanterns}>
        {["I", "II", "III", "IV", "V", "VI"].map((numeral, index) => {
          const stage = stageById(
            ["awakening", "acceptance", "analysis", "exit", "rebuilding", "creation"][index],
          );
          const lit = stage ? shore.byStage[stage.id] > 0 : false;
          return (
            <View key={numeral} style={styles.lantern}>
              <View style={[styles.flame, lit && styles.flameLit]} />
              <Text style={styles.lanternNum}>{numeral}</Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.sea}>
        The sea does not keep score. A lantern lights when you keep a page on that shore. Missing a day changes nothing.
      </Text>

      <View style={styles.tiles}>
        <Tile label="Workbook" detail="Six stages" onPress={() => nav.reset({ name: "workbook" })} />
        <Tile label="Journal" detail="Private pages" onPress={() => nav.reset({ name: "journal" })} />
        <Tile label="Project" detail="Ninety days" onPress={() => nav.reset({ name: "project" })} />
      </View>

      <View style={styles.links}>
        <QuietLink label="The method" onPress={() => nav.push({ name: "about" })} />
        <QuietLink label="Safety" onPress={() => nav.push({ name: "safety" })} />
        <QuietLink label="Privacy" onPress={() => nav.push({ name: "privacy" })} />
      </View>
    </Screen>
  );
}

function Tile({ label, detail, onPress }: { label: string; detail: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.tile}>
      <Text style={styles.tileLabel}>{label}</Text>
      <Text style={styles.tileDetail}>{detail}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: {
    width: "100%",
    height: 280,
    borderRadius: 22,
    marginBottom: 16,
    backgroundColor: colors.sea,
  },
  kicker: { fontFamily: fonts.bodyItalic, color: colors.gold, fontSize: 13 },
  title: { fontFamily: fonts.display, fontSize: 40, lineHeight: 44, color: colors.seaDeep },
  epigraph: {
    fontFamily: fonts.displayItalic,
    fontSize: 22,
    lineHeight: 30,
    color: colors.sea,
    marginBottom: 16,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 8,
    marginBottom: 22,
  },
  cardKicker: { fontFamily: fonts.bodyItalic, color: colors.roseDeep, fontSize: 13 },
  cardTitle: { fontFamily: fonts.display, fontSize: 28, color: colors.ink },
  cardBody: { fontFamily: fonts.body, fontSize: 14, lineHeight: 22, color: colors.inkSoft, marginBottom: 6 },
  shoreHead: { gap: 4, marginBottom: 12 },
  section: { fontFamily: fonts.display, fontSize: 26, color: colors.seaDeep },
  shoreCount: { fontFamily: fonts.bodyItalic, color: colors.inkSoft, fontSize: 13 },
  lanterns: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  lantern: { alignItems: "center", gap: 6 },
  flame: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: "transparent",
  },
  flameLit: { backgroundColor: colors.gold, borderColor: colors.gold },
  lanternNum: { fontFamily: fonts.display, color: colors.inkSoft, fontSize: 14 },
  sea: { fontFamily: fonts.bodyItalic, color: colors.inkSoft, fontSize: 13, lineHeight: 20, marginBottom: 18 },
  tiles: { flexDirection: "row", gap: 8 },
  tile: {
    flex: 1,
    backgroundColor: colors.roseWash,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  tileLabel: { fontFamily: fonts.display, fontSize: 18, color: colors.roseDeep },
  tileDetail: { fontFamily: fonts.body, fontSize: 11, color: colors.inkSoft, marginTop: 2 },
  links: { flexDirection: "row", justifyContent: "space-between", marginTop: 22 },
});
