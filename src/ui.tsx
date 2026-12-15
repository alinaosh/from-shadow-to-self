import { useState, type ReactNode } from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconBook, IconFeather, IconHome, IconMirror } from "./icons";
import { useI18n } from "./i18n";
import { tabFor, useNav, type TabName } from "./nav";
import { colors, fonts } from "./theme";

const smallWords = new Set(["a", "an", "the", "and", "or", "of", "to", "in", "on", "for", "with"]);

export const IPHONE_WIDTH = 390;
export const IPHONE_HEIGHT = 844;

const mirror = require("../assets/hero-mirror.jpg");
const MIRROR_SRC_W = 1200;
const MIRROR_SRC_H = 1600;
/** Both faces in hero-mirror.jpg sit in this band (y=200, height 512). */
const MIRROR_CROP_TOP = 200;
const MIRROR_CROP_SPAN = 512;
const MIRROR_BORDER = 2;

export function useContentWidth() {
  const { width } = useWindowDimensions();
  const phone = Platform.OS === "web" && width >= 700 ? IPHONE_WIDTH : width;
  return Math.max(280, phone - 44);
}

export function mirrorFrameHeight(contentWidth: number) {
  const inner = Math.max(0, contentWidth - MIRROR_BORDER * 2);
  return Math.round((inner * MIRROR_CROP_SPAN) / MIRROR_SRC_W + MIRROR_BORDER * 2);
}

export function WideMirror({ height, style }: { height: number; style?: ViewStyle }) {
  const contentW = useContentWidth();
  const [innerW, setInnerW] = useState(() => Math.max(0, contentW - MIRROR_BORDER * 2));
  const imageH = innerW * (MIRROR_SRC_H / MIRROR_SRC_W);
  return (
    <View
      style={[styles.wideMirror, { height }, style]}
      onLayout={(event) => {
        const next = Math.max(0, Math.round(event.nativeEvent.layout.width) - MIRROR_BORDER * 2);
        setInnerW((prev) => (prev === next ? prev : next));
      }}
    >
      <Image
        source={mirror}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
        style={{
          position: "absolute",
          left: 0,
          width: innerW,
          height: imageH,
          top: -imageH * (MIRROR_CROP_TOP / MIRROR_SRC_H),
        }}
      />
    </View>
  );
}

export function usePhoneHeight() {
  const { width, height } = useWindowDimensions();
  if (Platform.OS === "web" && width >= 700) return IPHONE_HEIGHT;
  return height;
}

export function useFoldHeight(tab: boolean) {
  const screenH = usePhoneHeight();
  const insets = useSafeAreaInsets();
  const bar = insets.top + 148;
  const tabBar = tab ? 62 + Math.max(insets.bottom, 10) : insets.bottom;
  return Math.max(360, screenH - bar - tabBar);
}

export function softenTitle(raw: string) {
  const letters = raw.replace(/[^A-Za-z]/g, "");
  if (!letters || letters !== letters.toUpperCase()) return raw;
  return raw
    .toLowerCase()
    .split(" ")
    .map((word, index) => {
      const bare = word.replace(/[^a-z]/g, "");
      if (index > 0 && smallWords.has(bare)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

export function displayTitle(raw: string) {
  const [head, ...rest] = raw.split(/\.\s+/);
  return {
    title: softenTitle(head),
    kicker: rest.length ? rest.join(". ") : undefined,
  };
}

export function Ornament() {
  return (
    <View style={styles.ornament}>
      <View style={styles.ornamentLine} />
      <View style={styles.mirrorMark} />
      <View style={styles.ornamentLine} />
    </View>
  );
}

export function Button({
  label,
  onPress,
  tone = "rose",
}: {
  label: string;
  onPress: () => void;
  tone?: "rose" | "sea";
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        tone === "sea" && styles.buttonSea,
        pressed && { opacity: 0.86 },
      ]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

export function QuietLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8}>
      <Text style={styles.quietLink}>{label}</Text>
    </Pressable>
  );
}

export function LangSwitch() {
  const { lang, setLang, t } = useI18n();
  const label = (code: "ru" | "en" | "de") =>
    code === "ru" ? t.langRu : code === "de" ? t.langDe : t.langEn;
  return (
    <View style={styles.lang}>
      {(["ru", "en", "de"] as const).map((code) => {
        const active = lang === code;
        return (
          <Pressable
            key={code}
            accessibilityRole="button"
            onPress={() => setLang(code)}
            style={[styles.langBtn, active && styles.langOn]}
          >
            <Text style={[styles.langText, active && styles.langTextOn]}>{label(code)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function QuietButton({ onPress }: { onPress: () => void }) {
  const { t } = useI18n();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.quietA11y}
      onPress={onPress}
      style={({ pressed }) => [styles.quietButton, pressed && { opacity: 0.88 }]}
    >
      <View style={styles.quietMark} />
      <View style={styles.quietCopy}>
        <Text style={styles.quietTitle}>{t.quiet}</Text>
        <Text style={styles.quietHint}>{t.quietHint}</Text>
      </View>
    </Pressable>
  );
}

export function Bar({ back }: { back?: boolean }) {
  const nav = useNav();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
      <View style={styles.barRow}>
        {back ? (
          <QuietLink label={t.back} onPress={nav.back} />
        ) : (
          <Text style={styles.brand}>{t.brand}</Text>
        )}
        <LangSwitch />
      </View>
      <QuietButton onPress={() => nav.push({ name: "discreet" })} />
    </View>
  );
}

export function Screen({
  children,
  tab = true,
  back = false,
}: {
  children: ReactNode;
  tab?: boolean;
  back?: boolean;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <Bar back={back} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 22,
          paddingBottom: (tab ? 108 : 36) + insets.bottom,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      {tab ? <TabBar /> : null}
    </View>
  );
}

export function Prose({ paragraphs, compact = false }: { paragraphs: string[]; compact?: boolean }) {
  return (
    <View>
      {paragraphs.map((paragraph, index) => {
        const note = paragraph.startsWith("N.B.");
        const quote = !compact && paragraph.startsWith("“") && paragraph.length < 220;
        return (
          <Text
            key={`${index}-${paragraph.slice(0, 18)}`}
            selectable
            style={[styles.prose, compact && styles.proseCompact, note && styles.note, quote && styles.quote]}
          >
            {paragraph}
          </Text>
        );
      })}
    </View>
  );
}

export function briefText(paragraphs: string[], maxChars = 420) {
  const shown: string[] = [];
  let used = 0;
  for (const paragraph of paragraphs) {
    if (shown.length >= 2) break;
    if (used > 0 && used + paragraph.length > maxChars) break;
    if (shown.length === 0 && paragraph.length > maxChars) {
      const cut = paragraph.slice(0, maxChars).replace(/\s+\S*$/, "");
      return { shown: [`${cut}…`], rest: paragraphs };
    }
    shown.push(paragraph);
    used += paragraph.length;
  }
  return { shown, rest: paragraphs.slice(shown.length) };
}

export function Fold({
  label,
  moreLabel,
  paragraphs,
  maxChars = 420,
}: {
  label: string;
  moreLabel: string;
  paragraphs: string[];
  maxChars?: number;
}) {
  const [open, setOpen] = useState(false);
  if (!paragraphs.length) return null;
  const brief = briefText(paragraphs, maxChars);
  const visible = open ? paragraphs : brief.shown;
  return (
    <View style={styles.fold}>
      <Text style={styles.foldLabel}>{label}</Text>
      <Prose paragraphs={visible} compact />
      {brief.rest.length > 0 && !open ? (
        <Pressable accessibilityRole="button" onPress={() => setOpen(true)} hitSlop={8}>
          <Text style={styles.more}>{moreLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  lined = false,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  lined?: boolean;
}) {
  const { t } = useI18n();
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={lined ? t.writeHere : (placeholder ?? t.onlyIf)}
        placeholderTextColor="#B7A394"
        multiline
        textAlignVertical="top"
        style={lined ? styles.lined : styles.input}
      />
    </View>
  );
}

const tabs: { name: TabName; Icon: (props: { color: string }) => ReactNode }[] = [
  { name: "home", Icon: IconHome },
  { name: "workbook", Icon: IconBook },
  { name: "journal", Icon: IconFeather },
  { name: "about", Icon: IconMirror },
];

function TabBar() {
  const nav = useNav();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const active = tabFor(nav.route);
  return (
    <View style={[styles.tabs, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {tabs.map((tab) => {
        const color = tab.name === active ? colors.roseDeep : colors.inkSoft;
        return (
          <Pressable
            key={tab.name}
            accessibilityRole="button"
            accessibilityLabel={t.tabs[tab.name]}
            onPress={() => nav.reset({ name: tab.name })}
            style={styles.tab}
          >
            <tab.Icon color={color} />
            <Text style={[styles.tabLabel, { color }]} numberOfLines={2}>
              {t.tabs[tab.name]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function keptStyle(kept: boolean): TextStyle {
  return { color: kept ? colors.sage : colors.gold };
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ivory },
  wideMirror: {
    width: "100%",
    borderRadius: 12,
    borderWidth: MIRROR_BORDER,
    borderColor: colors.gold,
    backgroundColor: colors.seaDeep,
    overflow: "hidden",
  },
  bar: {
    paddingHorizontal: 22,
    paddingBottom: 10,
    gap: 10,
  },
  barRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  lang: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: 14,
    overflow: "hidden",
  },
  langBtn: { paddingVertical: 5, paddingHorizontal: 10 },
  langOn: { backgroundColor: colors.sea },
  langText: { fontFamily: fonts.body, fontSize: 12, color: colors.sea },
  langTextOn: { color: colors.paper },
  quietButton: {
    minHeight: 76,
    borderRadius: 38,
    borderWidth: 1.5,
    borderColor: colors.gold,
    backgroundColor: colors.sea,
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  quietMark: {
    width: 28,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.gold,
  },
  quietCopy: { flex: 1 },
  quietTitle: {
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 32,
    color: colors.paper,
  },
  quietHint: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: "#F0D7C4",
    marginTop: 1,
  },
  brand: {
    fontFamily: fonts.displayItalic,
    color: colors.sea,
    fontSize: 18,
  },
  quietLink: {
    fontFamily: fonts.body,
    color: colors.roseDeep,
    fontSize: 13,
  },
  ornament: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 14,
  },
  ornamentLine: { flex: 1, height: 1, backgroundColor: colors.gold },
  mirrorMark: {
    width: 12,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.gold,
  },
  button: {
    backgroundColor: colors.rose,
    borderRadius: 28,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: "center",
  },
  buttonSea: { backgroundColor: colors.sea },
  buttonText: {
    fontFamily: fonts.body,
    color: colors.paper,
    fontSize: 15,
  },
  prose: {
    fontFamily: fonts.body,
    color: colors.ink,
    fontSize: 15.5,
    lineHeight: 26,
    marginBottom: 14,
  },
  proseCompact: {
    fontSize: 14.5,
    lineHeight: 23,
    marginBottom: 10,
  },
  fold: { marginBottom: 8 },
  foldLabel: {
    fontFamily: fonts.body,
    color: colors.roseDeep,
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  more: {
    fontFamily: fonts.body,
    color: colors.gold,
    fontSize: 13,
    marginBottom: 8,
  },
  quote: {
    fontFamily: fonts.displayItalic,
    fontSize: 22,
    lineHeight: 30,
    color: colors.sea,
  },
  note: {
    borderLeftWidth: 2,
    borderLeftColor: colors.rose,
    paddingLeft: 12,
    color: colors.inkSoft,
  },
  field: { marginBottom: 14 },
  fieldLabel: {
    fontFamily: fonts.bodyItalic,
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 6,
  },
  input: {
    minHeight: 88,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: fonts.body,
    color: colors.ink,
    fontSize: 15,
    lineHeight: 22,
  },
  lined: {
    minHeight: 72,
    borderBottomWidth: 1,
    borderBottomColor: colors.gold,
    backgroundColor: "transparent",
    paddingHorizontal: 2,
    paddingVertical: 8,
    fontFamily: fonts.body,
    color: colors.ink,
    fontSize: 16,
    lineHeight: 26,
  },
  tabs: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    backgroundColor: colors.paper,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 8,
  },
  tab: { flex: 1, alignItems: "center", gap: 3, paddingHorizontal: 2 },
  tabLabel: { fontFamily: fonts.body, fontSize: 10, textAlign: "center" },
});
