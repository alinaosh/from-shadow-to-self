import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useI18n } from "../i18n";
import { useNav } from "../nav";
import { useStore } from "../store";
import { colors, fonts } from "../theme";
import { Button, LangSwitch, QuietButton } from "../ui";

export function Lock() {
  const insets = useSafeAreaInsets();
  const nav = useNav();
  const { t } = useI18n();
  const { unlock } = useStore();
  const [pin, setPin] = useState("");
  const [wrong, setWrong] = useState(false);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 48 }]}>
      <View style={styles.top}>
        <Text style={styles.kicker}>{t.lock.kicker}</Text>
        <LangSwitch />
      </View>
      <Text style={styles.title}>{t.lock.title}</Text>
      <Text style={styles.body}>{t.lock.body}</Text>
      <TextInput
        value={pin}
        onChangeText={(value) => {
          setWrong(false);
          setPin(value.replace(/\D/g, "").slice(0, 4));
        }}
        keyboardType="number-pad"
        secureTextEntry
        placeholder="••••"
        placeholderTextColor="#C7B4A6"
        style={styles.input}
      />
      {wrong ? <Text style={styles.wrong}>{t.lock.wrong}</Text> : null}
      <Button
        label={t.lock.open}
        onPress={() => {
          unlock(pin).then((ok) => {
            if (!ok) {
              setWrong(true);
              setPin("");
              return;
            }
            nav.reset({ name: "welcome" });
          });
        }}
      />
      <View style={{ marginTop: 22 }}>
        <QuietButton onPress={() => nav.push({ name: "discreet" })} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ivory, paddingHorizontal: 28 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  kicker: { fontFamily: fonts.displayItalic, color: colors.sea, fontSize: 18, flex: 1 },
  title: { fontFamily: fonts.display, fontSize: 42, color: colors.seaDeep, marginTop: 8 },
  body: { fontFamily: fonts.body, color: colors.inkSoft, fontSize: 15, lineHeight: 24, marginVertical: 16 },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    fontFamily: fonts.display,
    fontSize: 32,
    letterSpacing: 10,
    color: colors.ink,
    marginBottom: 12,
  },
  wrong: { fontFamily: fonts.bodyItalic, color: colors.roseDeep, marginBottom: 12 },
});
