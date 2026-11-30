import { StyleSheet, Text, View } from "react-native";
import { answerKey, blockById, type Exercise } from "../content";
import { useI18n } from "../i18n";
import { useStore } from "../store";
import { colors, fonts } from "../theme";
import { displayTitle, Field, Fold, Screen } from "../ui";

export function BlockScreen({ stageId, blockId }: { stageId: string; blockId: string }) {
  const { t, book } = useI18n();
  const found = blockById(stageId, blockId, book);
  if (!found) {
    return (
      <Screen back>
        <Text style={styles.title}>{t.block.missing}</Text>
      </Screen>
    );
  }
  const { stage, block } = found;
  const shown = displayTitle(block.title);
  const index = stage.blocks.findIndex((item) => item.id === block.id) + 1;
  const exercises: Exercise[] = block.exercises.length
    ? block.exercises
    : [
        {
          id: "notes",
          title: t.block.notesTitle,
          prompt: [t.block.notesPrompt],
          fields: [{ id: "notes", label: t.block.notesLabel }],
        },
      ];

  return (
    <Screen back>
      <Text style={styles.kicker}>
        {t.block.kicker(stage.numeral, index, stage.blocks.length)}
      </Text>
      <Text style={styles.title}>{shown.title}</Text>
      {shown.kicker ? <Text style={styles.deck}>{shown.kicker}</Text> : null}

      {block.paragraphs.length ? (
        <Fold
          label={t.block.theory}
          moreLabel={t.block.rest}
          paragraphs={block.paragraphs}
          maxChars={380}
        />
      ) : null}

      {exercises.map((exercise, exerciseIndex) => (
        <ExerciseCard
          key={exercise.id}
          number={exerciseIndex + 1}
          stageId={stage.id}
          blockId={block.id}
          exercise={exercise}
        />
      ))}
    </Screen>
  );
}

function ExerciseCard({
  number,
  stageId,
  blockId,
  exercise,
}: {
  number: number;
  stageId: string;
  blockId: string;
  exercise: Exercise;
}) {
  const { data, setAnswerField } = useStore();
  const { t } = useI18n();
  const key = answerKey(stageId, blockId, exercise.id);
  const saved = data.answers[key]?.fields ?? {};
  const kept = Object.values(saved).some((value) => value.trim());
  const prompt = exercise.prompt.filter((line) => !line.startsWith("Exercise"));

  return (
    <View style={styles.sheet}>
      <View style={styles.sheetHead}>
        <Text style={styles.number}>{t.count(number)}</Text>
        <Text style={styles.exerciseTitle}>{exercise.title}</Text>
      </View>
      {prompt.length ? (
        <Fold
          label={t.block.doThis}
          moreLabel={t.block.full}
          paragraphs={prompt}
          maxChars={220}
        />
      ) : null}
      {exercise.fields.map((field) => (
        <Field
          key={field.id}
          lined
          label={field.label}
          value={saved[field.id] ?? ""}
          onChangeText={(value) => setAnswerField(key, field.id, value)}
        />
      ))}
      <Text style={styles.kept}>
        {kept ? t.block.kept : t.block.blank}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  kicker: { fontFamily: fonts.bodyItalic, color: colors.gold, fontSize: 13 },
  title: { fontFamily: fonts.display, fontSize: 34, lineHeight: 38, color: colors.seaDeep, marginBottom: 6 },
  deck: { fontFamily: fonts.displayItalic, fontSize: 18, color: colors.roseDeep, marginBottom: 12 },
  sheet: {
    marginTop: 8,
    marginBottom: 16,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    borderLeftWidth: 3,
    borderLeftColor: colors.gold,
    padding: 14,
  },
  sheetHead: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginBottom: 8 },
  number: {
    fontFamily: fonts.display,
    fontSize: 20,
    lineHeight: 26,
    color: colors.roseDeep,
    marginTop: 2,
  },
  exerciseTitle: { flex: 1, fontFamily: fonts.display, fontSize: 26, lineHeight: 30, color: colors.ink },
  kept: { fontFamily: fonts.bodyItalic, color: colors.inkSoft, fontSize: 12, lineHeight: 18 },
});
