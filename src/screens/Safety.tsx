import { StyleSheet, Text } from "react-native";
import { useI18n } from "../i18n";
import { useNav } from "../nav";
import { colors, fonts } from "../theme";
import { Button, Ornament, Screen } from "../ui";

export function Safety() {
  const nav = useNav();
  const { t } = useI18n();
  return (
    <Screen back>
      <Text style={styles.kicker}>{t.safety.kicker}</Text>
      <Text style={styles.title}>{t.safety.title}</Text>
      <Ornament />
      <Text style={styles.body}>{t.safety.one}</Text>
      <Text style={styles.body}>{t.safety.two}</Text>
      <Text style={styles.body}>{t.safety.three}</Text>
      <Text style={styles.sub}>{t.safety.sub}</Text>
      <Text style={styles.body}>{t.safety.four}</Text>
      <Button label={t.safety.cover} onPress={() => nav.push({ name: "discreet" })} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { fontFamily: fonts.bodyItalic, color: colors.gold, fontSize: 13 },
  title: { fontFamily: fonts.display, fontSize: 42, color: colors.seaDeep },
  sub: { fontFamily: fonts.display, fontSize: 28, color: colors.sea, marginBottom: 6 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 25, color: colors.ink, marginBottom: 14 },
});
