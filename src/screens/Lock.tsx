import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNav } from "../nav";
import { useStore } from "../store";
import { colors, fonts } from "../theme";
import { Button } from "../ui";

export function Lock() {
  const insets = useSafeAreaInsets();
  const nav = useNav();
  const { unlock, data } = useStore();
  const [pin, setPin] = useState("");
  const [wrong, setWrong] = useState(false);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 48 }]}>
      <Text style={styles.kicker}>From Shadow to Self</Text>
      <Text style={styles.title}>The door is shut</Text>
      <Text style={styles.body}>Enter the 4-digit code. The pages stay on this phone either way.</Text>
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
      {wrong ? <Text style={styles.wrong}>That code does not open the door.</Text> : null}
      <Button
        label="Open"
        onPress={() => {
          unlock(pin).then((ok) => {
            if (!ok) {
              setWrong(true);
              setPin("");
              return;
            }
            nav.reset(data.welcomeSeen ? { name: "home" } : { name: "welcome" });
          });
        }}
      />
      <Text
        style={styles.quiet}
        onPress={() => nav.push({ name: "discreet" })}
      >
        Quiet
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ivory, paddingHorizontal: 28 },
  kicker: { fontFamily: fonts.displayItalic, color: colors.sea, fontSize: 18 },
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
  quiet: { fontFamily: fonts.body, color: colors.roseDeep, textAlign: "center", marginTop: 22 },
});
