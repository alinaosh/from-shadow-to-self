import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { useNav } from "../nav";
import { useStore } from "../store";
import { colors, fonts } from "../theme";
import { Button, Ornament, Screen } from "../ui";

export function Privacy() {
  const nav = useNav();
  const { data, setPin, clearPin, erase } = useStore();
  const [pin, setPinValue] = useState("");
  const [confirmErase, setConfirmErase] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <Screen back>
      <Text style={styles.kicker}>On this phone</Text>
      <Text style={styles.title}>Privacy</Text>
      <Ornament />
      <Text style={styles.body}>
        Journal pages, exercises and the project stay in this app’s storage. They are not sent anywhere. A code only gates the door. It is not full encryption yet.
      </Text>
      <Text style={styles.sub}>{data.pinHash ? "Change the code" : "Set a 4-digit code"}</Text>
      <TextInput
        value={pin}
        onChangeText={(value) => setPinValue(value.replace(/\D/g, "").slice(0, 4))}
        keyboardType="number-pad"
        secureTextEntry
        placeholder="4 digits"
        placeholderTextColor="#B7A394"
        style={styles.input}
      />
      <Button
        label="Save code"
        onPress={() => {
          if (pin.length !== 4) {
            setMessage("Use exactly 4 digits.");
            return;
          }
          setPin(pin).then(() => {
            setPinValue("");
            setMessage("The door will ask for this code the next time you open the app.");
          });
        }}
      />
      {data.pinHash ? (
        <View style={{ marginTop: 10 }}>
          <Button
            label="Remove the code"
            tone="sea"
            onPress={() => {
              clearPin();
              setMessage("The code is gone. The pages are still here.");
            }}
          />
        </View>
      ) : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <Text style={styles.sub}>Erase everything</Text>
      <Text style={styles.body}>
        This deletes the journal, the exercises, the project and the code from this phone. It cannot be undone.
      </Text>
      {confirmErase ? (
        <Button
          label="Yes, erase everything"
          onPress={() => {
            erase();
            nav.reset({ name: "welcome" });
          }}
        />
      ) : (
        <Button label="Erase everything" tone="sea" onPress={() => setConfirmErase(true)} />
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
