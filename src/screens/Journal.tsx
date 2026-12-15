import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useI18n } from "../i18n";
import { useStore, type JournalEntry, type JournalKind, type Mood } from "../store";
import { colors, fonts } from "../theme";
import { Button, Ornament, Screen } from "../ui";

const kindIds: JournalKind[] = ["entry", "letter", "insight"];
const moodIds: Mood[] = ["calm", "heavy", "angry", "hopeful", "numb", "tender"];

export function Journal() {
  const { lang, t } = useI18n();
  const { data, saveJournal, removeJournal } = useStore();
  const [kind, setKind] = useState<JournalKind>("entry");
  const [editing, setEditing] = useState<JournalEntry | null>(null);
  const visible = data.journal.filter((entry) => entry.kind === kind);

  return (
    <Screen>
      <Text style={styles.kicker}>{t.journal.kicker}</Text>
      <Text style={styles.title}>{t.journal.title}</Text>
      <Ornament />
      <View style={styles.tabs}>
        {kindIds.map((id) => {
          const active = id === kind;
          const label = id === "entry" ? t.journal.entries : id === "letter" ? t.journal.letters : t.journal.insights;
          return (
            <Pressable accessibilityRole="button" key={id} onPress={() => setKind(id)} style={[styles.tab, active && styles.tabOn]}>
              <Text style={[styles.tabText, active && styles.tabTextOn]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
      {editing ? (
        <Editor
          entry={editing}
          onChange={setEditing}
          onSave={() => {
            if (!editing.body.trim() && !editing.title.trim()) return;
            saveJournal({ ...editing, updatedAt: new Date().toISOString() });
            setEditing(null);
          }}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <Button
          label={kind === "letter" ? t.journal.writeLetter : kind === "insight" ? t.journal.keepInsight : t.journal.newEntry}
          onPress={() =>
            setEditing({
              id: `${Date.now()}`,
              kind,
              mood: null,
              title: "",
              body: "",
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            })
          }
        />
      )}
      <View style={{ height: 16 }} />
      {visible.length === 0 && !editing ? (
        <Text style={styles.empty}>
          {kind === "letter" ? t.journal.letterEmpty : t.journal.empty}
        </Text>
      ) : null}
      {visible.map((entry) => (
        <Pressable key={entry.id} onPress={() => setEditing(entry)} style={styles.card}>
          <Text style={styles.cardTitle}>{entry.title.trim() || t.journal.untitled}</Text>
          <Text style={styles.cardMeta}>
            {new Date(entry.createdAt).toLocaleDateString(
              lang === "ru" ? "ru-RU" : lang === "de" ? "de-DE" : "en-GB",
            )}
            {entry.mood ? `  ·  ${t.journal.moods[entry.mood]}` : ""}
          </Text>
          <Text style={styles.cardBody} numberOfLines={4}>
            {entry.body}
          </Text>
          <Pressable onPress={() => removeJournal(entry.id)} hitSlop={8}>
            <Text style={styles.delete}>{t.journal.remove}</Text>
          </Pressable>
        </Pressable>
      ))}
    </Screen>
  );
}

function Editor({
  entry,
  onChange,
  onSave,
  onCancel,
}: {
  entry: JournalEntry;
  onChange: (entry: JournalEntry) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  return (
    <View style={styles.editor}>
      <TextInput
        value={entry.title}
        onChangeText={(title) => onChange({ ...entry, title })}
        placeholder={entry.kind === "letter" ? t.journal.letterTitle : t.journal.titleOptional}
        placeholderTextColor="#B7A394"
        style={styles.titleInput}
      />
      <View style={styles.moods}>
        {moodIds.map((id) => {
          const active = entry.mood === id;
          return (
            <Pressable
              accessibilityRole="button"
              key={id}
              onPress={() => onChange({ ...entry, mood: active ? null : id })}
              style={[styles.mood, active && styles.moodOn]}
            >
              <Text style={[styles.moodText, active && styles.moodTextOn]}>{t.journal.moods[id]}</Text>
            </Pressable>
          );
        })}
      </View>
      <TextInput
        value={entry.body}
        onChangeText={(body) => onChange({ ...entry, body })}
        placeholder={t.journal.freely}
        placeholderTextColor="#B7A394"
        multiline
        textAlignVertical="top"
        style={styles.bodyInput}
      />
      <Button label={t.journal.keep} onPress={onSave} />
      <Pressable onPress={onCancel} style={{ alignItems: "center", marginTop: 10 }}>
        <Text style={styles.delete}>{t.journal.close}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  kicker: { fontFamily: fonts.bodyItalic, color: colors.gold, fontSize: 13 },
  title: { fontFamily: fonts.display, fontSize: 42, color: colors.seaDeep },
  tabs: { flexDirection: "row", gap: 8, marginBottom: 16 },
  tab: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: colors.card,
  },
  tabOn: { backgroundColor: colors.sea, borderColor: colors.sea },
  tabText: { fontFamily: fonts.body, color: colors.ink, fontSize: 13 },
  tabTextOn: { color: colors.paper },
  empty: { fontFamily: fonts.bodyItalic, color: colors.inkSoft, fontSize: 15, lineHeight: 24, marginTop: 16 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    marginBottom: 10,
  },
  cardTitle: { fontFamily: fonts.display, fontSize: 24, color: colors.ink },
  cardMeta: { fontFamily: fonts.body, color: colors.gold, fontSize: 12, marginVertical: 4 },
  cardBody: { fontFamily: fonts.body, color: colors.inkSoft, fontSize: 14, lineHeight: 22 },
  delete: { fontFamily: fonts.body, color: colors.roseDeep, fontSize: 13, marginTop: 8 },
  editor: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    gap: 10,
  },
  titleInput: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.ink,
  },
  moods: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  mood: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  moodOn: { backgroundColor: colors.roseWash, borderColor: colors.rose },
  moodText: { fontFamily: fonts.body, color: colors.inkSoft, fontSize: 12 },
  moodTextOn: { color: colors.roseDeep },
  bodyInput: {
    minHeight: 140,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 24,
    color: colors.ink,
  },
});
