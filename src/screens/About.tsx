import { Image, StyleSheet, Text, useWindowDimensions, Platform } from "react-native";
import { useI18n } from "../i18n";
import { useNav } from "../nav";
import { colors, fonts } from "../theme";
import { IPHONE_WIDTH, Ornament, Prose, Screen } from "../ui";

const hero = require("../../assets/hero-mirror.jpg");

export function About() {
  const nav = useNav();
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const phone = Platform.OS === "web" && width >= 700 ? IPHONE_WIDTH : width;
  const frameW = Math.round((phone - 44) * 0.7);
  const frameH = Math.round(frameW * (4 / 3));
  return (
    <Screen back={nav.stack.length > 1}>
      <Image
        source={hero}
        style={[styles.hero, { width: frameW, height: frameH }]}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
      <Text style={styles.kicker}>{t.about.kicker}</Text>
      <Text style={styles.title}>{t.about.storyTitle}</Text>
      <Ornament />
      <Prose paragraphs={t.about.story} />
      <Text style={styles.method}>{t.about.title}</Text>
      <Prose paragraphs={[t.welcome.steps[0].body]} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignSelf: "center",
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.gold,
    marginBottom: 18,
    overflow: "hidden",
    backgroundColor: colors.seaDeep,
  },
  kicker: { fontFamily: fonts.bodyItalic, color: colors.gold, fontSize: 13 },
  title: { fontFamily: fonts.display, fontSize: 42, color: colors.seaDeep },
  method: { fontFamily: fonts.display, fontSize: 32, color: colors.seaDeep, marginTop: 12, marginBottom: 8 },
});
