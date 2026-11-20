import { StyleSheet, Text } from "react-native";
import { workbook } from "../content";
import { colors, fonts } from "../theme";
import { Ornament, Prose, Screen } from "../ui";

export function About() {
  return (
    <Screen back>
      <Text style={styles.kicker}>Anastasia Zorina</Text>
      <Text style={styles.title}>The method</Text>
      <Ornament />
      <Text style={styles.note}>
        The chapters that follow are the author’s English workbook. The buttons, the map and the lanterns are the frame around them.
      </Text>
      <Prose paragraphs={workbook.intro} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { fontFamily: fonts.bodyItalic, color: colors.gold, fontSize: 13 },
  title: { fontFamily: fonts.display, fontSize: 42, color: colors.seaDeep },
  note: { fontFamily: fonts.bodyItalic, color: colors.inkSoft, fontSize: 14, lineHeight: 22, marginBottom: 8 },
});
