import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { useI18n } from "../i18n";
import { useNav } from "../nav";
import { useStore } from "../store";
import { colors, fonts } from "../theme";
import { Button, Ornament, Screen } from "../ui";

export function Privacy() {
  const nav = useNav();
  const { t } = useI18n();
  const { data, setPin, clearPin, erase } = useStore();
  const [pin, setPinValue] = useState("");
  const [confirmErase, setConfirmErase] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <Screen back>
      <Text style={styles.kicker}>{t.privacy.kicker}</Text>
      <Text style={styles.title}>{t.privacy.title}</Text>
      <Ornament />
      <Text style={styles.body}>{t.privacy.body}</Text>
      <Text style={styles.sub}>{data.pinHash ? t.privacy.change : t.privacy.set}</Text>
      <TextInput
        value={pin}
        onChangeText={(value) => setPinValue(value.replace(/\D/g, "").slice(0, 4))}
        keyboardType="number-pad"
        secureTextEntry
        placeholder={t.privacy.digits}
        placeholderTextColor="#B7A394"
        style={styles.input}
      />
      <Button
        label={t.privacy.save}
        onPress={() => {
          if (pin.length !== 4) {
            setMessage(t.privacy.exact);
            return;
          }
          setPin(pin).then(() => {
            setPinValue("");
            setMessage(t.privacy.next);
          });
        }}
      />
      {data.pinHash ? (
        <View style={{ marginTop: 10 }}>
          <Button
            label={t.privacy.remove}
            tone="sea"
            onPress={() => {
              clearPin();
              setMessage(t.privacy.gone);
            }}
          />
        </View>
      ) : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <Text style={styles.sub}>{t.privacy.eraseTitle}</Text>
      <Text style={styles.body}>{t.privacy.eraseBody}</Text>
      {confirmErase ? (
        <Button
          label={t.privacy.yes}
          onPress={() => {
            erase();
            nav.reset({ name: "welcome" });
          }}
        />
      ) : (
        <Button label={t.privacy.eraseTitle} tone="sea" onPress={() => setConfirmErase(true)} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { fontFamily: fonts.bodyItalic, color: colors.gold, fontSize: 13 },
  title: { fontFamily: fonts.display, fontSize: 42, color: colors.seaDeep },
  sub: { fontFamily: fonts.display, fontSize: 28, color: colors.sea, marginTop: 8, marginBottom: 8 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 25, color: colors.ink, marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    fontFamily: fonts.display,
    fontSize: 28,
    letterSpacing: 8,
    color: colors.ink,
    marginBottom: 12,
  },
  message: { fontFamily: fonts.bodyItalic, color: colors.sage, marginTop: 12, lineHeight: 21 },
});
