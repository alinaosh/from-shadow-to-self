import { type ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconBook, IconFeather, IconHome, IconMap, IconStar } from "./icons";
import { tabFor, useNav, type TabName } from "./nav";
import { colors, fonts } from "./theme";

const smallWords = new Set(["a", "an", "the", "and", "or", "of", "to", "in", "on", "for", "with"]);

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

export function Bar({ back }: { back?: boolean }) {
  const nav = useNav();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 6 }]}>
      {back ? (
        <QuietLink label="Back" onPress={nav.back} />
      ) : (
        <Text style={styles.brand}>From Shadow to Self</Text>
      )}
      <QuietLink label="Quiet" onPress={() => nav.push({ name: "discreet" })} />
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

export function Prose({ paragraphs }: { paragraphs: string[] }) {
  return (
    <View>
      {paragraphs.map((paragraph, index) => {
        const note = paragraph.startsWith("N.B.");
        const quote = paragraph.startsWith("“") && paragraph.length < 220;
        return (
          <Text
            key={`${index}-${paragraph.slice(0, 18)}`}
            selectable
            style={[styles.prose, note && styles.note, quote && styles.quote]}
          >
            {paragraph}
          </Text>
        );
      })}
    </View>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder = "Only if you wish",
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#B7A394"
        multiline
        textAlignVertical="top"
        style={styles.input}
      />
    </View>
  );
}

const tabs: { name: TabName; label: string; Icon: (props: { color: string }) => ReactNode }[] = [
  { name: "home", label: "Home", Icon: IconHome },
  { name: "map", label: "Map", Icon: IconMap },
  { name: "workbook", label: "Workbook", Icon: IconBook },
  { name: "journal", label: "Journal", Icon: IconFeather },
  { name: "project", label: "Project", Icon: IconStar },
];

function TabBar() {
  const nav = useNav();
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
            accessibilityLabel={tab.label}
            onPress={() => nav.reset({ name: tab.name })}
            style={styles.tab}
          >
            <tab.Icon color={color} />
            <Text style={[styles.tabLabel, { color }]}>{tab.label}</Text>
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
  bar: {
    paddingHorizontal: 22,
    paddingBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
  tab: { flex: 1, alignItems: "center", gap: 3 },
  tabLabel: { fontFamily: fonts.body, fontSize: 10 },
});
