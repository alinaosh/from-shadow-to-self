import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useI18n } from "../i18n";
import { useNav } from "../nav";
import { colors, fonts } from "../theme";
import { Button, mirrorFrameHeight, Ornament, QuietLink, Screen, useContentWidth, useFoldHeight, WideMirror } from "../ui";

const BRAND_H = 38;
const FRAME_GAP = 10;
const WINDOW_GAP = 8;
const KICKER_H = 30;
const TITLE_H = 92;
const ORNAMENT_H = 44;
const BUTTON_H = 52;
const SKIP_H = 46;
const ACTIONS_H = BUTTON_H + SKIP_H;
const CARD_CHROME = KICKER_H + TITLE_H + ORNAMENT_H + ACTIONS_H;

let rememberedStep = 0;

export function Welcome() {
  const nav = useNav();
  const { t } = useI18n();
  const steps = t.welcome.steps;
  const [step, setStep] = useState(() =>
    rememberedStep >= 0 && rememberedStep < steps.length ? rememberedStep : 0,
  );
  const fold = useFoldHeight(false);
  const frameH = mirrorFrameHeight(useContentWidth());
  const mastH = frameH + FRAME_GAP + BRAND_H;
  const columnH = Math.max(540, fold - 36);
  const windowH = columnH - mastH - WINDOW_GAP;
  const bodyH = windowH - CARD_CHROME;
  const go = (next: number) => {
    rememberedStep = next;
    setStep(next);
  };

  const finish = () => {
    rememberedStep = 0;
    nav.reset({ name: "home" });
  };

  const card = steps[step] ?? steps[0];
  return (
    <Screen tab={false}>
      <View style={[styles.column, { height: columnH }]}>
        <View style={[styles.mast, { height: mastH }]}>
          <WideMirror height={frameH} style={styles.frameSlot} />
          <Text style={styles.brand} numberOfLines={1}>
            {t.brand}
          </Text>
        </View>
        <View style={[styles.window, { height: windowH }]}>
          <View style={styles.kickerSlot}>
            {card.kicker ? (
              <Text style={styles.kicker} numberOfLines={1}>
                {card.kicker}
              </Text>
            ) : null}
          </View>
          <Text style={styles.title} numberOfLines={2}>
            {card.title}
          </Text>
          <View style={styles.ornamentSlot}>
            <Ornament />
          </View>
          <ScrollView
            style={{ height: bodyH }}
            contentContainerStyle={styles.bodyContent}
            nestedScrollEnabled
            showsVerticalScrollIndicator
          >
            <Text style={styles.body}>{card.body}</Text>
          </ScrollView>
          <View style={styles.actions}>
            <View style={styles.buttonSlot}>
              <Button
                label={step === steps.length - 1 ? t.welcome.continue : t.welcome.next}
                onPress={() => (step === steps.length - 1 ? finish() : go(step + 1))}
              />
            </View>
            <View style={styles.skip}>
              <QuietLink label={t.welcome.skip} onPress={finish} />
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  column: { justifyContent: "flex-start", overflow: "hidden" },
  mast: { alignItems: "stretch", overflow: "hidden" },
  frameSlot: { marginBottom: FRAME_GAP },
  brand: {
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: BRAND_H,
    height: BRAND_H,
    color: colors.seaDeep,
    textAlign: "center",
  },
  window: { marginTop: WINDOW_GAP, overflow: "hidden" },
  kickerSlot: { height: 22, justifyContent: "flex-end", marginBottom: 8, overflow: "hidden" },
  kicker: {
    fontFamily: fonts.bodyItalic,
    color: colors.gold,
    fontSize: 13,
    lineHeight: 18,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 42,
    lineHeight: 46,
    height: TITLE_H,
    color: colors.seaDeep,
    overflow: "hidden",
  },
  ornamentSlot: { height: ORNAMENT_H, overflow: "hidden" },
  bodyContent: { paddingBottom: 8 },
  body: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 26,
    color: colors.inkSoft,
  },
  actions: { height: ACTIONS_H, overflow: "hidden" },
  buttonSlot: { height: BUTTON_H, overflow: "hidden", justifyContent: "center" },
  skip: { alignItems: "center", marginTop: 14, height: 32, overflow: "hidden" },
});
