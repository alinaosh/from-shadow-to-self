import { Image, StyleSheet, Text, View } from "react-native";
import { useNav } from "../nav";
import { useStore } from "../store";
import { colors, fonts } from "../theme";
import { Button, Ornament, QuietLink, Screen } from "../ui";

const hero = require("../../assets/hero-mirror.jpg");

export function Welcome() {
  const nav = useNav();
  const { setWelcomeSeen } = useStore();

  const enter = (route: "assessment" | "map") => {
    setWelcomeSeen();
    nav.reset(route === "assessment" ? { name: "assessment" } : { name: "map" });
  };

  return (
    <Screen tab={false}>
      <Image source={hero} style={styles.hero} resizeMode="cover" />
      <Text style={styles.kicker}>An original method by Anastasia Zorina</Text>
      <Text style={styles.title}>From Shadow{"\n"}to Self</Text>
      <Ornament />
      <Text style={styles.lead}>
        A journey from pain to freedom, from survival to creation. For adult women.
      </Text>
      <Text style={styles.body}>
        Before the book, one quiet question: where are you standing? This is not a
        diagnosis. It only chooses a place to open the pages. You may begin anywhere.
      </Text>
      <View style={styles.actions}>
        <Button label="Find where I am" onPress={() => enter("assessment")} />
        <QuietLink label="I already know — open the map" onPress={() => enter("map")} />
      </View>
      <Text style={styles.footer}>
        A private workbook. Not therapy, and not emergency help. If you are in danger,
        contact your local emergency number.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    width: "88%",
    alignSelf: "center",
    height: 460,
    borderRadius: 230,
    borderWidth: 2,
    borderColor: colors.gold,
    marginBottom: 18,
    backgroundColor: colors.seaDeep,
  },
  kicker: {
    fontFamily: fonts.bodyItalic,
    color: colors.gold,
    fontSize: 13,
    marginBottom: 8,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 48,
    lineHeight: 50,
    color: colors.seaDeep,
  },
  lead: {
    fontFamily: fonts.displayItalic,
    fontSize: 22,
    lineHeight: 30,
    color: colors.ink,
    marginBottom: 12,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 25,
    color: colors.inkSoft,
  },
  actions: { marginTop: 22, gap: 16, alignItems: "center" },
  footer: {
    marginTop: 28,
    fontFamily: fonts.bodyItalic,
    fontSize: 12,
    lineHeight: 19,
    color: colors.gold,
  },
});
