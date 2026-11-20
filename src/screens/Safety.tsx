import { StyleSheet, Text } from "react-native";
import { useNav } from "../nav";
import { colors, fonts } from "../theme";
import { Button, Ornament, Screen } from "../ui";

export function Safety() {
  const nav = useNav();
  return (
    <Screen back>
      <Text style={styles.kicker}>Always available</Text>
      <Text style={styles.title}>Safety</Text>
      <Ornament />
      <Text style={styles.body}>
        This is a private workbook for adult women, drawn from Anastasia Zorina’s method. It is not therapy, not a diagnosis, and not emergency help.
      </Text>
      <Text style={styles.body}>
        If you are in immediate danger, contact the emergency number where you are. In the European Union that number is 112. The app cannot call for you, and it cannot know whether leaving today would make you safer.
      </Text>
      <Text style={styles.body}>
        Leaving can raise the risk for a time. The Exit Strategy chapters are for planning with care: a place to go, a person you trust, documents, money, and the children. If you are afraid, speak with a local specialist service before you act. This book does not tell you when to leave.
      </Text>
      <Text style={styles.sub}>The Quiet button</Text>
      <Text style={styles.body}>
        Quiet covers the book with an ordinary shopping note. It does not close the app, hide the icon, lock the phone, or erase what you wrote. Someone who opens the app again will see the book, unless you have set a code under Privacy.
      </Text>
      <Button label="Cover the book" onPress={() => nav.push({ name: "discreet" })} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { fontFamily: fonts.bodyItalic, color: colors.gold, fontSize: 13 },
  title: { fontFamily: fonts.display, fontSize: 42, color: colors.seaDeep },
  sub: { fontFamily: fonts.display, fontSize: 28, color: colors.sea, marginBottom: 6 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 25, color: colors.ink, marginBottom: 14 },
});
